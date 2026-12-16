using BusinessLayer.Common;
using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace BusinessLayer.Services
{
    public class BusinessItemService : IBusinessItemService
    {
        private readonly IBusinessItemRepository _repository;
        private readonly IBusinessCategoryRepository _businessCategoryRepository;
        private readonly IBusinessRepository _businessRepository;
        private readonly IItemImageService _itemImageService;

        public BusinessItemService(
            IBusinessItemRepository repository,
            IBusinessCategoryRepository businessCategoryRepository,
            IBusinessRepository businessRepository,
            IItemImageService itemImageService)
        {
            _repository = repository;
            _businessCategoryRepository = businessCategoryRepository;
            _businessRepository = businessRepository;
            _itemImageService = itemImageService;
        }

        public async Task<List<BusinessItemResponseDto>> GetAll()
        {
            var items = await _repository.GetAllWithImages();

            return items
                .Select(MapToDto)
                .ToList();
        }

        public async Task<BusinessItemResponseDto> GetById(int id)
        {
            var item = await _repository.GetByIdWithImages(id);

            if (item == null)
                throw new KeyNotFoundException("المنتج غير موجود.");

            return MapToDto(item);
        }

        public async Task<List<BusinessItemResponseDto>> GetByBusinessCategoryId(int businessCategoryId)
        {
            var category = await _businessCategoryRepository.GetById(businessCategoryId);

            if (category == null)
                throw new KeyNotFoundException("القسم غير موجود.");

            var items = await _repository.GetByBusinessCategoryId(businessCategoryId);

            return items
                .Select(MapToDto)
                .ToList();
        }

        public async Task Add(BusinessItemCreateDto dto, CurrentUser actor)
        {
            if (dto == null)
                throw new ArgumentException("بيانات المنتج مطلوبة.");

            if (dto.BusinessCategoryId <= 0)
                throw new ArgumentException("معرّف القسم غير صحيح.");

            if (string.IsNullOrWhiteSpace(dto.ItemName))
                throw new ArgumentException("اسم المنتج مطلوب.");

            if (dto.Price < 0)
                throw new ArgumentException("سعر المنتج لا يمكن أن يكون سالباً.");

            var category = await _businessCategoryRepository.GetById(dto.BusinessCategoryId);

            if (category == null)
                throw new KeyNotFoundException("القسم غير موجود.");

            var business = await GetBusinessForCategory(category);

            Guard.EnsureOwner(business.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية إضافة منتجات لهذه المنشأة.");

            var images = dto.Images ?? new List<IFormFile>();

            foreach (var image in images)
            {

                UploadValidator.EnsureImage(image, "إحدى الصور");
            }

            var item = new BusinessItem
            {
                BusinessCategoryId = dto.BusinessCategoryId,
                ItemName = dto.ItemName.Trim(),
                Description = dto.Description ?? string.Empty,
                Price = dto.Price,
                Status = "Active",
                CreatedAt = DateTime.Now
            };

            await _repository.Add(item);
            await _repository.Save();

            foreach (var image in images)
            {
                var imageDto = new ItemImageCreateDto
                {
                    BusinessItemId = item.BusinessItemId,
                    Image = image
                };

                await _itemImageService.Add(imageDto, actor);
            }
        }

        public async Task Update(int id, BusinessItemUpdateDto dto, CurrentUser actor)
        {
            if (dto == null)
                throw new ArgumentException("بيانات المنتج مطلوبة.");

            var item = await _repository.GetByIdWithBusinessOwner(id);

            if (item == null)
                throw new KeyNotFoundException("المنتج غير موجود.");

            var owner = item.BusinessCategory?.Business;

            if (owner == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            Guard.EnsureOwner(owner.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية تعديل منتجات هذه المنشأة.");

            if (dto.BusinessCategoryId <= 0)
                throw new ArgumentException("معرّف القسم غير صحيح.");

            if (string.IsNullOrWhiteSpace(dto.ItemName))
                throw new ArgumentException("اسم المنتج مطلوب.");

            if (dto.Price < 0)
                throw new ArgumentException("سعر المنتج لا يمكن أن يكون سالباً.");

            var category = await _businessCategoryRepository.GetById(dto.BusinessCategoryId);

            if (category == null)
                throw new KeyNotFoundException("القسم غير موجود.");

            var targetBusiness = await GetBusinessForCategory(category);

            Guard.EnsureOwner(targetBusiness.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية نقل المنتج إلى هذه المنشأة.");

            item.BusinessCategoryId = dto.BusinessCategoryId;
            item.ItemName = dto.ItemName.Trim();
            item.Description = dto.Description ?? string.Empty;
            item.Price = dto.Price;

            _repository.Update(item);

            await _repository.Save();
        }

        public async Task Delete(int id, CurrentUser actor)
        {
            var item = await _repository.GetByIdWithBusinessOwner(id);

            if (item == null)
                throw new KeyNotFoundException("المنتج غير موجود.");

            var owner = item.BusinessCategory?.Business;

            if (owner == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            Guard.EnsureOwner(owner.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية حذف منتجات هذه المنشأة.");

            _repository.Delete(item);

            await _repository.Save();
        }

        private async Task<Business> GetBusinessForCategory(BusinessCategory category)
        {
            var business = category.Business ?? await _businessRepository.GetById(category.BusinessId);

            if (business == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            return business;
        }

        private static BusinessItemResponseDto MapToDto(BusinessItem item)
        {
            return new BusinessItemResponseDto
            {
                BusinessItemId = item.BusinessItemId,
                BusinessCategoryId = item.BusinessCategoryId,
                ItemName = item.ItemName,
                Description = item.Description,
                Price = item.Price,
                Status = item.Status,
                CreatedAt = item.CreatedAt,
                ImageUrls = item.ItemImages
                    .OrderBy(image => image.SortOrder)
                    .Select(image => image.ImageUrl)
                    .ToList()
            };
        }
    }
}
