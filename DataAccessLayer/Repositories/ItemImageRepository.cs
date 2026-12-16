using DataAccessLayer.Context;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DataAccessLayer.Repositories
{
    public class ItemImageRepository : GenericRepository<ItemImage>, IItemImageRepository
    {
        public ItemImageRepository(AppDbContext context)
            : base(context)
        {
        }

        public async Task<List<ItemImage>> GetByBusinessItemId(
            int businessItemId)
        {
            return await table
                .Where(i => i.BusinessItemId == businessItemId)
                .OrderBy(i => i.SortOrder)
                .ToListAsync();
        }
    }
}
