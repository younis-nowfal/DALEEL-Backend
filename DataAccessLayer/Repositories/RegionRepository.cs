using DataAccessLayer.Context;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DataAccessLayer.Repositories
{
    public class RegionRepository : GenericRepository<Region>, IRegionRepository
    {
        public RegionRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<List<Region>> GetByCityId(int cityId)
        {
            return await table
                .Where(r => r.CityId == cityId)
                .ToListAsync();
        }

        public async Task<bool> ExistsByName(int cityId, string regionName)
        {
            return await table.AnyAsync(r =>
                r.CityId == cityId &&
                r.RegionName == regionName);
        }

        public async Task<bool> ExistsByName(int cityId, string regionName, int regionId)
        {
            return await table.AnyAsync(r =>
                r.CityId == cityId &&
                r.RegionName == regionName &&
                r.RegionId != regionId);
        }
    }
}
