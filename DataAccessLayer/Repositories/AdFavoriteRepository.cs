using DataAccessLayer.Context;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DataAccessLayer.Repositories
{
    public class AdFavoriteRepository : GenericRepository<AdFavorite>, IAdFavoriteRepository
    {
        public AdFavoriteRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<List<AdFavorite>> GetByUserId(int userId)
        {
            return await table
                .Include(f => f.Ad)
                .Where(f => f.UserId == userId)
                .OrderByDescending(f => f.CreatedAt)
                .ToListAsync();
        }

        public async Task<AdFavorite?> GetByUserIdAndAdId(int userId, int adId)
        {
            return await table
                .FirstOrDefaultAsync(f => f.UserId == userId && f.AdId == adId);
        }
    }
}
