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
using System.Threading.Tasks;

namespace BusinessLayer.Services
{
    public class ItemImageService : IItemImageService
    {
        private readonly IItemImageRepository _repository;
        private readonly IBusinessItemRepository _businessItemRepository;
        private readonly IWebHostEnvironment _environment;

        public ItemImageService(
            IItemImageRepository repository,
            IBusinessItemRepository businessItemRepository,
            IWebHostEnvironment environment)
        {
            _repository = repository;
            _businessItemRepository = businessItemRepository;
            _environment = environment;
        }

        public async Task<List<ItemImageResponseDto>> GetAll()
        {
            var images = await _repository.GetAll();

            return images.Select(MapToDto).ToList();
        }

        public async Task<ItemImageResponseDto> GetById(int id)
        {
            var image = await _repository.GetById(id);

            if (image == null)
                throw new KeyNotFoundException("الصورة غير موجودة.");

            return MapToDto(image);
        }

        public async Task<List<ItemImageResponseDto>> GetByBusinessItemId(int businessItemId)
        {
            var businessItem = await _businessItemRepository.GetById(businessItemId);

            if (businessItem == null)
                throw new KeyNotFoundException("المنتج غير موجود.");

            var images = await _repository.GetByBusinessItemId(businessItemId);

            return images.Select(MapToDto).ToList();
        }

        public async Task Add(ItemImageCreateDto dto, CurrentUser actor)
        {
            var businessItem = await _businessItemRepository.GetByIdWithBusinessOwner(dto.BusinessItemId);

            if (businessItem == null)
                throw new KeyNotFoundException("المنتج غير موجود.");

            var owner = businessItem.BusinessCategory?.Business;

            if (owner == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            Guard.EnsureOwner(owner.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية إضافة صور لهذا المنتج.");

            if (dto.Image == null || dto.Image.Length == 0)
                throw new ArgumentException("يرجى اختيار صورة.");

            UploadValidator.EnsureImage(dto.Image, "الصورة");

            var images = await _repository.GetByBusinessItemId(dto.BusinessItemId);

            string imageUrl = await SaveImage(dto.Image);

            var image = new ItemImage
            {
                BusinessItemId = dto.BusinessItemId,
                ImageUrl = imageUrl,
                SortOrder = images.Count + 1,
                IsPrimary = images.Count == 0,
                CreatedAt = DateTime.Now
            };

            try
            {
                await _repository.Add(image);
                await _repository.Save();
            }
            catch
            {
                DeleteImageFile(imageUrl);
                throw;
            }
        }

        public async Task Update(int id, ItemImageUpdateDto dto, CurrentUser actor)
        {
            var image = await _repository.GetById(id);

            if (image == null)
                throw new KeyNotFoundException("الصورة غير موجودة.");

            var businessItem = await _businessItemRepository.GetByIdWithBusinessOwner(image.BusinessItemId);

            if (businessItem == null)
                throw new KeyNotFoundException("المنتج غير موجود.");

            var owner = businessItem.BusinessCategory?.Business;

            if (owner == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            Guard.EnsureOwner(owner.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية تعديل صور هذا المنتج.");

            string oldImageUrl = image.ImageUrl;
            string? newImageUrl = null;

            if (dto.Image != null)
            {
                if (dto.Image.Length == 0)
                    throw new ArgumentException("ملف الصورة فارغ.");

                UploadValidator.EnsureImage(dto.Image, "الصورة");

                newImageUrl = await SaveImage(dto.Image);
                image.ImageUrl = newImageUrl;
            }

            if (dto.IsPrimary)
            {
                var images = await _repository.GetByBusinessItemId(image.BusinessItemId);

                foreach (var item in images)
                {
                    item.IsPrimary = false;
                    _repository.Update(item);
                }
            }

            image.SortOrder = dto.SortOrder;
            image.IsPrimary = dto.IsPrimary;

            _repository.Update(image);

            try
            {
                await _repository.Save();
            }
            catch
            {
                if (newImageUrl != null)
                    DeleteImageFile(newImageUrl);

                throw;
            }

            if (newImageUrl != null)
                DeleteImageFile(oldImageUrl);
        }

        public async Task Delete(int id, CurrentUser actor)
        {
            var image = await _repository.GetById(id);

            if (image == null)
                throw new KeyNotFoundException("الصورة غير موجودة.");

            var businessItem = await _businessItemRepository.GetByIdWithBusinessOwner(image.BusinessItemId);

            if (businessItem == null)
                throw new KeyNotFoundException("المنتج غير موجود.");

            var owner = businessItem.BusinessCategory?.Business;

            if (owner == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            Guard.EnsureOwner(owner.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية حذف صور هذا المنتج.");

            string imageUrl = image.ImageUrl;

            _repository.Delete(image);

            await _repository.Save();

            DeleteImageFile(imageUrl);
        }

        private async Task<string> SaveImage(IFormFile file)
        {
            if (string.IsNullOrWhiteSpace(_environment.WebRootPath))
                throw new Exception("تعذر تحديد مسار مجلد wwwroot.");

            string folderPath = Path.Combine(_environment.WebRootPath, "uploads", "items");

            Directory.CreateDirectory(folderPath);

            string fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);

            string filePath = Path.Combine(folderPath, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            return "/uploads/items/" + fileName;
        }

        private void DeleteImageFile(string imageUrl)
        {
            if (string.IsNullOrWhiteSpace(imageUrl))
                return;

            string fileName = Path.GetFileName(imageUrl);

            string filePath = Path.Combine(_environment.WebRootPath, "uploads", "items", fileName);

            if (File.Exists(filePath))
                File.Delete(filePath);
        }

        private static ItemImageResponseDto MapToDto(ItemImage image)
        {
            return new ItemImageResponseDto
            {
                BusinessImageId = image.BusinessImageId,
                BusinessItemId = image.BusinessItemId,
                ImageUrl = image.ImageUrl,
                SortOrder = image.SortOrder,
                IsPrimary = image.IsPrimary,
                CreatedAt = image.CreatedAt
            };
        }
    }
}
