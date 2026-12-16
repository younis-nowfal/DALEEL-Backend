using DataAccessLayer.Entites;

namespace DataAccessLayer.Interfaces
{
    public interface ICategoryRepository : IGenericRepository<Category>
    {
        Task<bool> ExistsByName(int? parentCategoryId, string categoryName);
        Task<bool> ExistsByName(int? parentCategoryId, string categoryName, int categoryId);
        Task<bool> HasDependencies(int categoryId);
        Task<List<Category>> GetMainCategories();
    }
}
