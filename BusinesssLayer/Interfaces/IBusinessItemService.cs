using BusinessLayer.Common;
using BusinessLayer.Dto;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BusinessLayer.Interfaces
{
    public interface IBusinessItemService
    {
        Task<List<BusinessItemResponseDto>> GetAll();

        Task<BusinessItemResponseDto> GetById(int id);

        Task<List<BusinessItemResponseDto>> GetByBusinessCategoryId(int businessCategoryId);

        Task Add(BusinessItemCreateDto dto, CurrentUser actor);

        Task Update(int id, BusinessItemUpdateDto dto, CurrentUser actor);

        Task Delete(int id, CurrentUser actor);
    }
}
