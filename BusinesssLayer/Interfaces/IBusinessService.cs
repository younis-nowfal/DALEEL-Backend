using BusinessLayer.Common;
using BusinessLayer.Dto;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BusinessLayer.Interfaces
{
    public interface IBusinessService
    {
        Task<List<BusinessResponseDto>> GetAll();

        Task<BusinessResponseDto> GetById(int id);

        Task<BusinessResponseDto> GetByUserId(int userId);

        Task<List<BusinessResponseDto>> GetByRegionId(int regionId);

        Task<List<BusinessResponseDto>> Search(string keyword);

        Task<string> Add(BusinessCreateDto dto, CurrentUser actor);

        Task<string> Update(int id, BusinessUpdateDto dto, CurrentUser actor);

        Task<string> UpdateLogo(int id, BusinessLogoUpdateDto dto, CurrentUser actor);

        Task<string> Delete(int id, CurrentUser actor);
    }
}
