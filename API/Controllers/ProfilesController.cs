using ApiLayer.Extensions;
using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ApiLayer.Controllers
{
    [Route("api/profiles")]
    [ApiController]
    public class ProfilesController : ControllerBase
    {
        private readonly IProfileService _service;

        public ProfilesController(IProfileService service)
        {
            _service = service;
        }

        [AllowAnonymous]
        [HttpGet("{userId:int}")]
        public async Task<IActionResult> GetByUserId(int userId)
        {
            var result = await _service.GetByUserId(userId);
            if (result == null)
                return NotFound(new { message = "الملف الشخصي غير موجود." });
            return Ok(result);
        }

        [Authorize]
        [HttpPut("{userId:int}")]
        public async Task<IActionResult> Update(int userId, [FromBody] ProfileUpdateDto dto)
        {
            var result = await _service.Update(userId, dto, User.GetCurrentUser());
            return Ok(new { message = result });
        }

        [Authorize]
        [HttpPost("{userId:int}/image")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadImage(int userId, [FromForm] ProfileImageDto dto)
        {
            var result = await _service.UploadImage(userId, dto, User.GetCurrentUser());
            return Ok(new { message = result });
        }

        [Authorize]
        [HttpDelete("{userId:int}/image")]
        public async Task<IActionResult> DeleteImage(int userId)
        {
            var result = await _service.DeleteImage(userId, User.GetCurrentUser());
            return Ok(new { message = result });
        }
    }
}
