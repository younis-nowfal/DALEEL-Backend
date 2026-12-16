using BusinessLayer.Common;
using BusinessLayer.Dto;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BusinessLayer.Interfaces
{
    public interface IBusinessCategoryService
    {
        Task<List<BusinessCategoryResponseDto>> GetAll();

        Task<BusinessCategoryResponseDto> GetById(int id);

        Task<List<BusinessCategoryResponseDto>> GetByBusinessId(int businessId);

        Task Add(BusinessCategoryCreateDto dto, CurrentUser actor);

        Task Update(int id, BusinessCategoryUpdateDto dto, CurrentUser actor);

        Task Delete(int id, CurrentUser actor);
    }
}
