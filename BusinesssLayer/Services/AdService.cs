using BusinessLayer.Common;
using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;

namespace BusinessLayer.Services
{
    public class AdService : IAdService
    {
        private readonly IAdRepository _adRepository;
        private readonly IUserRepository _userRepository;
        private readonly ICategoryRepository _categoryRepository;
        private readonly IRegionRepository _regionRepository;
        private readonly IBusinessItemRepository _businessItemRepository;
        private readonly ITagRepository _tagRepository;
        private readonly IWebHostEnvironment _environment;

        public AdService(
            IAdRepository adRepository,
            IUserRepository userRepository,
            ICategoryRepository categoryRepository,
            IRegionRepository regionRepository,
            IBusinessItemRepository businessItemRepository,
            ITagRepository tagRepository,
            IWebHostEnvironment environment)
        {
            _adRepository = adRepository;
            _userRepository = userRepository;
            _categoryRepository = categoryRepository;
            _regionRepository = regionRepository;
            _businessItemRepository = businessItemRepository;
            _tagRepository = tagRepository;
            _environment = environment;
        }

        public async Task<List<AdResponseDto>> GetAll()
        {
            var ads = await _adRepository.GetAllWithImages();
            return ads.Select(MapToResponse).ToList();
        }

        public async Task<AdResponseDto> GetById(int id)
        {
            var ad = await _adRepository.GetByIdWithImages(id);
            if (ad == null)
                throw new KeyNotFoundException("الإعلان غير موجود.");

            return MapToResponse(ad);
        }

        public async Task<List<AdResponseDto>> GetByUserId(int userId)
        {
            if (await _userRepository.GetById(userId) == null)
                throw new KeyNotFoundException("المستخدم غير موجود.");

            var ads = await _adRepository.GetByUserId(userId);
            return ads.Select(MapToResponse).ToList();
        }

        public async Task<List<AdResponseDto>> GetByCategoryId(int categoryId)
        {
            if (await _categoryRepository.GetById(categoryId) == null)
                throw new KeyNotFoundException("التصنيف غير موجود.");

            var ads = await _adRepository.GetByCategoryId(categoryId);
            return ads.Select(MapToResponse).ToList();
        }

        public async Task<List<AdResponseDto>> GetByRegionId(int regionId)
        {
            if (await _regionRepository.GetById(regionId) == null)
                throw new KeyNotFoundException("المنطقة غير موجودة.");

            var ads = await _adRepository.GetByRegionId(regionId);
            return ads.Select(MapToResponse).ToList();
        }

        public async Task<List<AdResponseDto>> Search(string? keyword)
        {
            string term = (keyword ?? string.Empty).Trim();
            var ads = await _adRepository.GetAllWithImages();

            if (term.Length > 0)
            {
                ads = ads.Where(a =>
                    (a.Title != null && a.Title.Contains(term, StringComparison.OrdinalIgnoreCase)) ||
                    (a.Description != null && a.Description.Contains(term, StringComparison.OrdinalIgnoreCase)) ||
                    (a.Content != null && a.Content.Contains(term, StringComparison.OrdinalIgnoreCase))
                ).ToList();
            }

            return ads.Select(MapToResponse).ToList();
        }

        public async Task<string> Add(AdCreateDto dto, CurrentUser actor)
        {
            if (await _userRepository.GetById(actor.UserId) == null)
                throw new KeyNotFoundException("المستخدم غير موجود.");

            var category = await _categoryRepository.GetById(dto.CategoryId);
            if (category == null)
                throw new KeyNotFoundException("التصنيف غير موجود.");
            if (!category.IsActive)
                throw new InvalidOperationException("لا يمكن إضافة إعلان في تصنيف غير مفعل.");

            if (await _regionRepository.GetById(dto.RegionId) == null)
                throw new KeyNotFoundException("المنطقة غير موجودة.");

            if (dto.BusinessItemId.HasValue)
            {
                var businessItem = await _businessItemRepository.GetByIdWithBusinessOwner(dto.BusinessItemId.Value);
                if (businessItem == null)
                    throw new KeyNotFoundException("عنصر العمل غير موجود.");
                if (businessItem.BusinessCategory?.Business?.UserId != actor.UserId && !actor.IsAdmin)
                    throw new InvalidOperationException("لا يمكنك إضافة إعلان لعنصر لا يخصك.");
                if (businessItem.Status != "Active")
                    throw new InvalidOperationException("لا يمكن إضافة إعلان لعنصر غير مفعل.");

                bool hasActiveAd = await _adRepository.HasActiveAdForBusinessItem(dto.BusinessItemId.Value, DateTime.Now);
                if (hasActiveAd)
                    throw new InvalidOperationException("يوجد إعلان نشط لهذا العنصر بالفعل.");
            }

            bool hasUploadedImages = dto.Images?.Any(image => image != null && image.Length > 0) == true;
            if (string.IsNullOrWhiteSpace(dto.Content) && !hasUploadedImages)
                throw new InvalidOperationException("يجب إدخال محتوى أو صورة واحدة على الأقل.");

            var tagIds = dto.TagIds?.Distinct().ToList() ?? new List<int>();
            foreach (var tagId in tagIds)
            {
                if (tagId <= 0)
                    throw new InvalidOperationException("معرف الوسم غير صالح.");
                if (await _tagRepository.GetById(tagId) == null)
                    throw new KeyNotFoundException($"الوسم رقم {tagId} غير موجود.");
            }

            List<AdAttributeCreateDto> attributes = new();
            if (!string.IsNullOrWhiteSpace(dto.AttributesJson))
            {
                try
                {
                    attributes = JsonSerializer.Deserialize<List<AdAttributeCreateDto>>(dto.AttributesJson,
                        new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new List<AdAttributeCreateDto>();
                }
                catch (JsonException)
                {
                    throw new ArgumentException("صيغة الخصائص غير صحيحة.");
                }
            }

            foreach (var attribute in attributes)
            {
                if (attribute == null || string.IsNullOrWhiteSpace(attribute.AttributeName) || string.IsNullOrWhiteSpace(attribute.AttributeValue))
                    throw new ArgumentException("كل خاصية يجب أن تحتوي على اسم وقيمة.");
                if (attribute.AttributeName.Trim().Length > 100 || attribute.AttributeValue.Trim().Length > 500)
                    throw new ArgumentException("اسم أو قيمة الخاصية أطول من الحد المسموح.");
            }

            var ad = new Ad
            {
                UserId = actor.UserId,
                CategoryId = dto.CategoryId,
                RegionId = dto.RegionId,
                BusinessItemId = dto.BusinessItemId,
                Title = dto.Title,
                Price = dto.Price,
                Description = dto.Description,
                Content = dto.Content,
                Status = "Active",
                CreatedAt = DateTime.Now,
                ExpiresAt = DateTime.Now.AddDays(30),
                AdAttributes = attributes.Select(a => new AdAttribute
                {
                    AttributeName = a.AttributeName.Trim(),
                    AttributeValue = a.AttributeValue.Trim()
                }).ToList(),
                AdTags = tagIds.Select(tagId => new AdTag { TagId = tagId }).ToList()
            };

            var uploadedImages = new List<AdImage>();
            try
            {
                uploadedImages = await PrepareImages(dto.Images);
                for (int i = 0; i < uploadedImages.Count; i++)
                {
                    uploadedImages[i].SortOrder = i + 1;
                    uploadedImages[i].IsPrimary = i == 0;
                }

                ad.AdImages = uploadedImages;
                await _adRepository.Add(ad);
                await _adRepository.Save();
            }
            catch
            {
                DeleteUploadedImageFiles(uploadedImages);
                throw;
            }

            return "تمت إضافة الإعلان بنجاح.";
        }

        public async Task<string> Update(int id, AdUpdateDto dto, CurrentUser actor)
        {
            var ad = await _adRepository.GetById(id);
            if (ad == null)
                throw new KeyNotFoundException("الإعلان غير موجود.");

            Guard.EnsureOwner(ad.UserId == actor.UserId, actor.IsAdmin, "لا يمكنك تعديل هذا الإعلان.");

            var category = await _categoryRepository.GetById(dto.CategoryId);
            if (category == null)
                throw new KeyNotFoundException("التصنيف غير موجود.");
            if (!category.IsActive)
                throw new InvalidOperationException("لا يمكن نقل الإعلان إلى تصنيف غير مفعل.");

            if (await _regionRepository.GetById(dto.RegionId) == null)
                throw new KeyNotFoundException("المنطقة غير موجودة.");

            if (dto.BusinessItemId != ad.BusinessItemId)
                throw new InvalidOperationException("لا يمكن تغيير عنصر العمل المرتبط بالإعلان.");

            ad.CategoryId = dto.CategoryId;
            ad.RegionId = dto.RegionId;
            ad.Title = dto.Title;
            ad.Price = dto.Price;
            ad.Description = dto.Description;
            ad.Content = dto.Content;

            _adRepository.Update(ad);
            await _adRepository.Save();

            return "تم تحديث الإعلان بنجاح.";
        }

        public async Task<string> Delete(int id, CurrentUser actor)
        {
            var ad = await _adRepository.GetById(id);
            if (ad == null)
                throw new KeyNotFoundException("الإعلان غير موجود.");

            Guard.EnsureOwner(ad.UserId == actor.UserId, actor.IsAdmin, "لا يمكنك حذف هذا الإعلان.");

            _adRepository.Delete(ad);
            await _adRepository.Save();

            return "تم حذف الإعلان بنجاح.";
        }

        private async Task<List<AdImage>> PrepareImages(List<IFormFile>? images)
        {
            var adImages = new List<AdImage>();
            if (images == null || images.Count == 0)
                return adImages;

            string rootPath = _environment.WebRootPath;
            if (string.IsNullOrWhiteSpace(rootPath))
                rootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");

            string folderPath = Path.Combine(rootPath, "uploads", "ads");
            Directory.CreateDirectory(folderPath);

            try
            {
                foreach (var image in images)
                {
                    if (image == null || image.Length == 0)
                        continue;

                    string extension = UploadValidator.EnsureImage(image, "صورة الإعلان");
                    string fileName = $"{Guid.NewGuid()}{extension}";
                    string filePath = Path.Combine(folderPath, fileName);

                    using (var stream = new FileStream(filePath, FileMode.CreateNew, FileAccess.Write))
                    {
                        await image.CopyToAsync(stream);
                    }

                    adImages.Add(new AdImage { ImageUrl = $"/uploads/ads/{fileName}" });
                }

                return adImages;
            }
            catch
            {
                DeleteUploadedImageFiles(adImages);
                throw;
            }
        }

        private void DeleteUploadedImageFiles(IEnumerable<AdImage> images)
        {
            string rootPath = _environment.WebRootPath;
            if (string.IsNullOrWhiteSpace(rootPath))
                rootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");

            string folderPath = Path.GetFullPath(Path.Combine(rootPath, "uploads", "ads"));

            foreach (var image in images)
            {
                string fileName = Path.GetFileName(image.ImageUrl);
                if (string.IsNullOrWhiteSpace(fileName))
                    continue;

                string filePath = Path.GetFullPath(Path.Combine(folderPath, fileName));
                if (!filePath.StartsWith(folderPath + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
                    continue;

                try
                {
                    if (File.Exists(filePath))
                        File.Delete(filePath);
                }
                catch
                {
                }
            }
        }

        private static AdResponseDto MapToResponse(Ad ad)
        {
            var imageUrls = ad.AdImages.OrderBy(i => i.SortOrder).Select(i => i.ImageUrl).ToList();

            return new AdResponseDto
            {
                AdId = ad.AdId,
                UserId = ad.UserId,
                CategoryId = ad.CategoryId,
                RegionId = ad.RegionId,
                BusinessItemId = ad.BusinessItemId,
                Title = ad.Title,
                Price = ad.Price,
                Description = ad.Description,
                Content = ad.Content,
                Status = ad.Status,
                ExpiresAt = ad.ExpiresAt,
                CreatedAt = ad.CreatedAt,
                ImageUrls = imageUrls
            };
        }
    }
}
