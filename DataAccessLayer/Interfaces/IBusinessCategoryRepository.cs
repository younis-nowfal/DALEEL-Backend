using DataAccessLayer.Entites;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccessLayer.Interfaces
{
    public interface IBusinessCategoryRepository : IGenericRepository<BusinessCategory>
    {
        Task<List<BusinessCategory>> GetByBusinessId(int businessId);
        Task<bool> IsCategoryExists(int businessId, string categoriesName);
        Task<bool> IsCategoryExists(int businessId, string categoriesName, int categoryId);
        Task<bool> HasItems(int businessCategoryId);

    }
}
