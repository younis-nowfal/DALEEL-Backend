using BusinessLayer.Common;
using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace BusinessLayer.Services
{
    public class BusinessCategoryService : IBusinessCategoryService
    {
        private readonly IBusinessCategoryRepository _repository;
        private readonly IBusinessRepository _businessRepository;

        public BusinessCategoryService(
            IBusinessCategoryRepository repository,
            IBusinessRepository businessRepository)
        {
            _repository = repository;
            _businessRepository = businessRepository;
        }

        public async Task<List<BusinessCategoryResponseDto>> GetAll()
        {
            var categories = await _repository.GetAll();

            return categories
                .Select(c => MapToDto(c))
                .ToList();
        }

        public async Task<BusinessCategoryResponseDto> GetById(int id)
        {
            var category = await _repository.GetById(id);

            if (category == null)
                throw new KeyNotFoundException("القسم غير موجود.");

            return MapToDto(category);
        }

        public async Task<List<BusinessCategoryResponseDto>> GetByBusinessId(int businessId)
        {
            var business = await _businessRepository.GetById(businessId);

            if (business == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            var categories = await _repository.GetByBusinessId(businessId);

            return categories
                .Select(c => MapToDto(c))
                .ToList();
        }

        public async Task Add(BusinessCategoryCreateDto dto, CurrentUser actor)
        {
            var business = await _businessRepository.GetById(dto.BusinessId);

            if (business == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            Guard.EnsureOwner(business.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية إضافة أقسام لهذه المنشأة.");

            if (await _repository.IsCategoryExists(dto.BusinessId, dto.CategoriesName))
                throw new InvalidOperationException("هذا القسم موجود بالفعل داخل المنشأة.");

            var category = new BusinessCategory
            {
                BusinessId = dto.BusinessId,
                CategoriesName = dto.CategoriesName
            };

            await _repository.Add(category);
            await _repository.Save();
        }

        public async Task Update(int id, BusinessCategoryUpdateDto dto, CurrentUser actor)
        {
            var category = await _repository.GetById(id);

            if (category == null)
                throw new KeyNotFoundException("القسم غير موجود.");

            var business = await _businessRepository.GetById(category.BusinessId);

            if (business == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            Guard.EnsureOwner(business.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية تعديل أقسام هذه المنشأة.");

            if (await _repository.IsCategoryExists(category.BusinessId, dto.CategoriesName, id))
                throw new InvalidOperationException("يوجد قسم آخر بهذا الاسم داخل المنشأة.");

            category.CategoriesName = dto.CategoriesName;

            _repository.Update(category);

            await _repository.Save();
        }

        public async Task Delete(int id, CurrentUser actor)
        {
            var category = await _repository.GetById(id);

            if (category == null)
                throw new KeyNotFoundException("القسم غير موجود.");

            var business = await _businessRepository.GetById(category.BusinessId);

            if (business == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            Guard.EnsureOwner(business.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية حذف أقسام هذه المنشأة.");

            if (await _repository.HasItems(id))
                throw new ArgumentException("لا يمكن حذف القسم لأنه يحتوي على منتجات.");

            _repository.Delete(category);

            await _repository.Save();
        }

        private BusinessCategoryResponseDto MapToDto(BusinessCategory category)
        {
            return new BusinessCategoryResponseDto
            {
                BusinessCategoryId = category.BusinessCategoryId,
                BusinessId = category.BusinessId,
                CategoriesName = category.CategoriesName,
                CreatedAt = category.CreatedAt
            };
        }
    }
}
