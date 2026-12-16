using ApiLayer.Extensions;
using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ApiLayer.Controllers
{
    [Route("api/item-images")]
    [ApiController]
    public class ItemImagesController : ControllerBase
    {
        private readonly IItemImageService _service;

        public ItemImagesController(IItemImageService service)
        {
            _service = service;
        }

        [AllowAnonymous]
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAll();
            return Ok(result);
        }

        [AllowAnonymous]
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetById(id);
            return Ok(result);
        }

        [AllowAnonymous]
        [HttpGet("business-item/{businessItemId:int}")]
        public async Task<IActionResult> GetByBusinessItemId(int businessItemId)
        {
            var result = await _service.GetByBusinessItemId(businessItemId);
            return Ok(result);
        }

        [Authorize]
        [HttpPost]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> Add([FromForm] ItemImageCreateDto dto)
        {
            await _service.Add(dto, User.GetCurrentUser());
            return StatusCode(StatusCodes.Status201Created, new { message = "تمت إضافة الصورة بنجاح." });
        }

        [Authorize]
        [HttpPut("{id:int}")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> Update(int id, [FromForm] ItemImageUpdateDto dto)
        {
            await _service.Update(id, dto, User.GetCurrentUser());
            return Ok(new { message = "تم تعديل الصورة بنجاح." });
        }

        [Authorize]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.Delete(id, User.GetCurrentUser());
            return Ok(new { message = "تم حذف الصورة بنجاح." });
        }
    }
}
