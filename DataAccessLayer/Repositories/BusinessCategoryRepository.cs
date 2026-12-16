using DataAccessLayer.Context;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccessLayer.Repositories
{
    public class BusinessCategoryRepository : GenericRepository<BusinessCategory>, IBusinessCategoryRepository
    {
        public BusinessCategoryRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<List<BusinessCategory>> GetByBusinessId(int businessId)
        {
            return await table
                .Where(c => c.BusinessId == businessId)
                .ToListAsync();
        }
        public async Task<bool> IsCategoryExists(int businessId, string categoriesName)
        {
            return await table.AnyAsync(c =>
                c.BusinessId == businessId &&
                c.CategoriesName == categoriesName);
        }
        public async Task<bool> IsCategoryExists(int businessId, string categoriesName, int categoryId)
        {
            return await table.AnyAsync(c =>
                c.BusinessId == businessId &&
                c.CategoriesName == categoriesName &&
                c.BusinessCategoryId != categoryId);
        }

        public async Task<bool> HasItems(int businessCategoryId)
        {
            return await context.BusinessItems
                .AnyAsync(item => item.BusinessCategoryId == businessCategoryId);
        }
    }
}
