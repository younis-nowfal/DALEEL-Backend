using BusinessLayer.Dto;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BusinessLayer.Interfaces
{
    public interface IRegionService
    {
        Task<List<RegionResponseDto>> GetAll();
        Task<RegionResponseDto> GetById(int id);
        Task<List<RegionResponseDto>> GetByCityId(int cityId);
        Task<string> Add(RegionCreateDto dto);
        Task<string> Update(int id, RegionUpdateDto dto);
        Task<string> Delete(int id);
    }
}
