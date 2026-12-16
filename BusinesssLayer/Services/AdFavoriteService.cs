using BusinessLayer.Common;
using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;

namespace BusinessLayer.Services
{
    public class AdFavoriteService : IAdFavoriteService
    {
        private readonly IAdFavoriteRepository _adFavoriteRepository;
        private readonly IUserRepository _userRepository;
        private readonly IAdRepository _adRepository;

        public AdFavoriteService(
            IAdFavoriteRepository adFavoriteRepository,
            IUserRepository userRepository,
            IAdRepository adRepository)
        {
            _adFavoriteRepository = adFavoriteRepository;
            _userRepository = userRepository;
            _adRepository = adRepository;
        }

        public async Task AddToFavorites(AdFavoriteCreateDto dto, CurrentUser actor)
        {
            var user = await _userRepository.GetById(actor.UserId);
            if (user == null)
                throw new KeyNotFoundException("User not found.");

            var ad = await _adRepository.GetById(dto.AdId);
            if (ad == null)
                throw new KeyNotFoundException("Ad not found.");

            var existingFavorite = await _adFavoriteRepository.GetByUserIdAndAdId(actor.UserId, dto.AdId);
            if (existingFavorite != null)
                throw new InvalidOperationException("Ad is already in favorites.");

            var favorite = new AdFavorite
            {
                UserId = actor.UserId,
                AdId = dto.AdId,
                CreatedAt = DateTime.Now
            };

            await _adFavoriteRepository.Add(favorite);
            await _adFavoriteRepository.Save();
        }

        public async Task RemoveFromFavorites(int adId, CurrentUser actor)
        {
            var favorite = await _adFavoriteRepository.GetByUserIdAndAdId(actor.UserId, adId);
            if (favorite == null)
                throw new KeyNotFoundException("Favorite not found.");

            _adFavoriteRepository.Delete(favorite);
            await _adFavoriteRepository.Save();
        }

        public async Task<List<AdFavoriteResponseDto>> GetByUserId(int userId, CurrentUser actor)
        {
            Guard.EnsureSelf(userId, actor, "You are not allowed to view another user's favorites.");

            var user = await _userRepository.GetById(userId);
            if (user == null)
                throw new KeyNotFoundException("User not found.");

            var favorites = await _adFavoriteRepository.GetByUserId(userId);

            return favorites.Select(f => new AdFavoriteResponseDto
            {
                AdFavoriteId = f.AdFavoriteId,
                UserId = f.UserId,
                AdId = f.AdId,
                CreatedAt = f.CreatedAt,
                AdTitle = f.Ad?.Title,
                AdPrice = f.Ad?.Price,
                AdDescription = f.Ad?.Description
            }).ToList();
        }

        public async Task<bool> IsFavorite(int adId, CurrentUser actor)
        {
            var user = await _userRepository.GetById(actor.UserId);
            if (user == null)
                throw new KeyNotFoundException("User not found.");

            var ad = await _adRepository.GetById(adId);
            if (ad == null)
                throw new KeyNotFoundException("Ad not found.");

            var favorite = await _adFavoriteRepository.GetByUserIdAndAdId(actor.UserId, adId);
            return favorite != null;
        }
    }
}
