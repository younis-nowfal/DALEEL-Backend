using ApiLayer.Extensions;
using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ApiLayer.Controllers
{
    [Route("api/ad-favorites")]
    [ApiController]
    [Authorize]
    public class AdFavoritesController : ControllerBase
    {
        private readonly IAdFavoriteService _service;

        public AdFavoritesController(IAdFavoriteService service)
        {
            _service = service;
        }

        [HttpPost]
        public async Task<IActionResult> AddToFavorites([FromBody] AdFavoriteCreateDto dto)
        {
            await _service.AddToFavorites(dto, User.GetCurrentUser());
            return StatusCode(StatusCodes.Status201Created, new { message = "تمت إضافة الإعلان إلى المفضلة بنجاح." });
        }

        [HttpDelete("{adId:int}")]
        public async Task<IActionResult> RemoveFromFavorites(int adId)
        {
            await _service.RemoveFromFavorites(adId, User.GetCurrentUser());
            return Ok(new { message = "تمت إزالة الإعلان من المفضلة بنجاح." });
        }

        [HttpGet("user/{userId:int}")]
        public async Task<IActionResult> GetByUserId(int userId)
        {
            var favorites = await _service.GetByUserId(userId, User.GetCurrentUser());
            return Ok(favorites);
        }

        [HttpGet("check/{adId:int}")]
        public async Task<IActionResult> IsFavorite(int adId)
        {
            var isFavorite = await _service.IsFavorite(adId, User.GetCurrentUser());
            return Ok(new { isFavorite });
        }
    }
}
