using DataAccessLayer.Entites;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DataAccessLayer.Interfaces
{
    public interface IBusinessRepository : IGenericRepository<Business>
    {
        Task<Business?> GetByUserId(int userId);
        Task<List<Business>> GetByRegionId(int regionId);
        Task<bool> IsUserHasBussiness(int userId);
        Task<List<Business>> Search(string keyword);
    }
}
