using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;

namespace BusinessLayer.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly ICategoryRepository _repository;

        public CategoryService(ICategoryRepository repository)
        {
            _repository = repository;
        }

        public async Task<List<CategoryResponseDto>> GetAll() =>
            (await _repository.GetAll()).Select(Map).ToList();

        public async Task<List<CategoryResponseDto>> GetMainCategories() =>
            (await _repository.GetMainCategories()).Select(Map).ToList();

        public async Task<CategoryResponseDto> GetById(int id)
        {
            var category = await _repository.GetById(id);
            if (category == null)
                throw new KeyNotFoundException("التصنيف غير موجود.");

            return Map(category);
        }

        public async Task<List<CategoryResponseDto>> GetChildren(int parentCategoryId)
        {
            var parent = await _repository.GetById(parentCategoryId);
            if (parent == null || !parent.IsActive)
                throw new KeyNotFoundException("التصنيف الأب غير موجود أو غير مفعل.");

            return (await _repository.GetAll())
                .Where(c => c.ParentCategoryId == parentCategoryId && c.IsActive)
                .Select(Map)
                .ToList();
        }

        private static CategoryResponseDto Map(Category category) => new()
        {
            CategoryId = category.CategoryId,
            ParentCategoryId = category.ParentCategoryId,
            CategoryName = category.CategoryName,
            IsActive = category.IsActive,
            CreatedAt = category.CreatedAt
        };
    }
}
