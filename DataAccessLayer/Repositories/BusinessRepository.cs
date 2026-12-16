using DataAccessLayer.Context;
using Microsoft.EntityFrameworkCore;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DataAccessLayer.Repositories
{
    public class BusinessRepository : GenericRepository<Business>, IBusinessRepository
    {
        public BusinessRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<Business?> GetByUserId(int userId)
        {
            return await table
                .FirstOrDefaultAsync(b => b.UserId == userId);
        }

        public async Task<List<Business>> GetByRegionId(int regionId)
        {
            return await table
                .Where(b => b.RegionId == regionId)
                .ToListAsync();
        }

        public async Task<bool> IsUserHasBussiness(int userId)
        {
            return await table
                .AnyAsync(b => b.UserId == userId);
        }

        public async Task<List<Business>> Search(string keyword)
        {
            return await table
                .Where(b => b.BusinessName.Contains(keyword))
                .ToListAsync();
        }
    }
}
