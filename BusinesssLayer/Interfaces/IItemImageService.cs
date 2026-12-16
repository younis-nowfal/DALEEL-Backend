using BusinessLayer.Common;
using BusinessLayer.Dto;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BusinessLayer.Interfaces
{
    public interface IItemImageService
    {
        Task<List<ItemImageResponseDto>> GetAll();

        Task<ItemImageResponseDto> GetById(int id);

        Task<List<ItemImageResponseDto>> GetByBusinessItemId(int businessItemId);

        Task Add(ItemImageCreateDto dto, CurrentUser actor);

        Task Update(int id, ItemImageUpdateDto dto, CurrentUser actor);

        Task Delete(int id, CurrentUser actor);
    }
}
