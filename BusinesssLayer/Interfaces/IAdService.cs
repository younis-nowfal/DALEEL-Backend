using BusinessLayer.Common;
using BusinessLayer.Dto;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BusinessLayer.Interfaces
{
    public interface IAdService
    {
        Task<List<AdResponseDto>> GetAll();
        Task<AdResponseDto> GetById(int id);
        Task<List<AdResponseDto>> GetByUserId(int userId);
        Task<List<AdResponseDto>> GetByCategoryId(int categoryId);
        Task<List<AdResponseDto>> GetByRegionId(int regionId);
        Task<List<AdResponseDto>> Search(string? keyword);
        Task<string> Add(AdCreateDto dto, CurrentUser actor);
        Task<string> Update(int id, AdUpdateDto dto, CurrentUser actor);
        Task<string> Delete(int id, CurrentUser actor);
    }
}
