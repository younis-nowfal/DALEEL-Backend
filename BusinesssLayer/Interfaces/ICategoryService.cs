using BusinessLayer.Dto;

namespace BusinessLayer.Interfaces
{
    public interface ICategoryService
    {
        Task<List<CategoryResponseDto>> GetAll();
        Task<List<CategoryResponseDto>> GetMainCategories();
        Task<CategoryResponseDto> GetById(int id);
        Task<List<CategoryResponseDto>> GetChildren(int parentCategoryId);
    }
}
