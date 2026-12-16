using DataAccessLayer.Context;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DataAccessLayer.Repositories
{
    public class BusinessItemRepository : GenericRepository<BusinessItem>, IBusinessItemRepository
    {
        public BusinessItemRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<List<BusinessItem>> GetAllWithImages()
        {
            return await WithImages().ToListAsync();
        }

        public async Task<BusinessItem?> GetByIdWithImages(int businessItemId)
        {
            return await WithImages().FirstOrDefaultAsync(i => i.BusinessItemId == businessItemId);
        }

        public async Task<List<BusinessItem>> GetByBusinessCategoryId(int businessCategoryId)
        {
            return await WithImages().Where(i => i.BusinessCategoryId == businessCategoryId).ToListAsync();
        }

        public async Task<BusinessItem?> GetByIdWithBusinessOwner(int businessItemId)
        {
            return await table
                .Include(i => i.BusinessCategory)
                    .ThenInclude(c => c.Business)
                .Include(i => i.ItemImages)
                .FirstOrDefaultAsync(i => i.BusinessItemId == businessItemId);
        }

        private IQueryable<BusinessItem> WithImages() => table.Include(i => i.ItemImages);
    }
}
