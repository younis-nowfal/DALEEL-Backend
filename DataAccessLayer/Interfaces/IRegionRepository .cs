using DataAccessLayer.Entites;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DataAccessLayer.Interfaces
{
    public interface IRegionRepository : IGenericRepository<Region>
    {
        Task<List<Region>> GetByCityId(int cityId);
        Task<bool> ExistsByName(int cityId, string regionName);
        Task<bool> ExistsByName(int cityId, string regionName, int regionId);
    }
}
