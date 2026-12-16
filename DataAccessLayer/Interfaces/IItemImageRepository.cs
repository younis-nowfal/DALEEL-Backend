using DataAccessLayer.Entites;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DataAccessLayer.Interfaces
{
    public interface IItemImageRepository : IGenericRepository<ItemImage>
    {
        Task<List<ItemImage>> GetByBusinessItemId(int businessItemId);
    }
}
