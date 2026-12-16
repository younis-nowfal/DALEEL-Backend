
using DataAccessLayer.Entites;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DataAccessLayer.Interfaces
{
    public interface IAdFavoriteRepository : IGenericRepository<AdFavorite>
    {
        Task<List<AdFavorite>> GetByUserId(int userId);

        Task<AdFavorite> GetByUserIdAndAdId(int userId, int adId);
    }
}
