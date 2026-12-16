using BusinessLayer.Common;
using BusinessLayer.Dto;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BusinessLayer.Interfaces
{
    public interface IAdFavoriteService
    {
        Task AddToFavorites(AdFavoriteCreateDto dto, CurrentUser actor);

        Task RemoveFromFavorites(int adId, CurrentUser actor);

        Task<List<AdFavoriteResponseDto>> GetByUserId(int userId, CurrentUser actor);

        Task<bool> IsFavorite(int adId, CurrentUser actor);
    }
}
