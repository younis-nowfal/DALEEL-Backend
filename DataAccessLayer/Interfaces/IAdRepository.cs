using DataAccessLayer.Entites;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DataAccessLayer.Interfaces
{
    public interface IAdRepository : IGenericRepository<Ad>
    {
        Task<List<Ad>> GetAllWithImages();
        Task<Ad?> GetByIdWithImages(int id);

        Task<List<Ad>> GetByUserId(int userId);

        Task<List<Ad>> GetByCategoryId(int categoryId);

        Task<List<Ad>> GetByRegionId(int regionId);

        Task<bool> HasActiveAdForBusinessItem(int businessItemId, DateTime currentDate);
    }

}
