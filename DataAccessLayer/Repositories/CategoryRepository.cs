using DataAccessLayer.Context;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace DataAccessLayer.Repositories
{
    public class CategoryRepository : GenericRepository<Category>, ICategoryRepository
    {
        public CategoryRepository(AppDbContext context) : base(context) { }

        public Task<bool> ExistsByName(int? parentCategoryId, string categoryName)
        {
            return table.AnyAsync(c =>
                c.ParentCategoryId == parentCategoryId &&
                c.CategoryName.ToLower() == categoryName.ToLower());
        }

        public Task<bool> ExistsByName(int? parentCategoryId, string categoryName, int categoryId)
        {
            return table.AnyAsync(c =>
                c.ParentCategoryId == parentCategoryId &&
                c.CategoryName.ToLower() == categoryName.ToLower() &&
                c.CategoryId != categoryId);
        }

        public async Task<bool> HasDependencies(int categoryId)
        {
            return await table.AnyAsync(c => c.ParentCategoryId == categoryId)
                || await context.Ads.AnyAsync(a => a.CategoryId == categoryId)
                || await context.Requests.AnyAsync(r => r.CategoryId == categoryId);
        }

        public async Task<List<Category>> GetMainCategories()
        {
            return await table
                .Where(c => c.ParentCategoryId == null && c.IsActive)
                .ToListAsync();
        }
    }
}
