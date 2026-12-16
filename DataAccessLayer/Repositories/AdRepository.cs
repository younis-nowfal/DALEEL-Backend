using DataAccessLayer.Context;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DataAccessLayer.Repositories
{
    public class AdRepository : GenericRepository<Ad>, IAdRepository
    {
        public AdRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<List<Ad>> GetAllWithImages()
        {
            return await WithImages().ToListAsync();
        }

        public async Task<Ad?> GetByIdWithImages(int id)
        {
            return await WithImages().FirstOrDefaultAsync(a => a.AdId == id);
        }

        public async Task<List<Ad>> GetByUserId(int userId)
        {
            return await WithImages().Where(a => a.UserId == userId).ToListAsync();
        }

        public async Task<List<Ad>> GetByCategoryId(int categoryId)
        {
            return await WithImages().Where(a => a.CategoryId == categoryId).ToListAsync();
        }

        public async Task<List<Ad>> GetByRegionId(int regionId)
        {
            return await WithImages().Where(a => a.RegionId == regionId).ToListAsync();
        }

        public async Task<bool> HasActiveAdForBusinessItem(int businessItemId, DateTime currentDate)
        {
            return await table.AnyAsync(a =>
                a.BusinessItemId == businessItemId &&
                a.Status == "Active" &&
                a.ExpiresAt > currentDate);
        }

        private IQueryable<Ad> WithImages() =>
            table
                .Include(a => a.AdImages)
                .Include(a => a.BusinessItem)
                    .ThenInclude(i => i!.ItemImages);
    }
}
