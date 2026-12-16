using DataAccessLayer.Entites;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DataAccessLayer.Interfaces
{
    public interface IBusinessItemRepository : IGenericRepository<BusinessItem>
    {
        Task<List<BusinessItem>> GetAllWithImages();
        Task<BusinessItem?> GetByIdWithImages(int businessItemId);

        Task<List<BusinessItem>> GetByBusinessCategoryId(int businessCategoryId);

        Task<BusinessItem?> GetByIdWithBusinessOwner(int businessItemId);
    }

}
