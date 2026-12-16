using ApiLayer.Extensions;
using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ApiLayer.Controllers
{
    [Route("api/business-items")]
    [ApiController]
    public class BusinessItemsController : ControllerBase
    {
        private readonly IBusinessItemService _service;

        public BusinessItemsController(IBusinessItemService service)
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
        [HttpGet("business-category/{businessCategoryId:int}")]
        public async Task<IActionResult> GetByBusinessCategoryId(int businessCategoryId)
        {
            var result = await _service.GetByBusinessCategoryId(businessCategoryId);
            return Ok(result);
        }

        [Authorize]
        [HttpPost]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> Add([FromForm] BusinessItemCreateDto dto)
        {
            await _service.Add(dto, User.GetCurrentUser());
            return StatusCode(StatusCodes.Status201Created, new { message = "تمت إضافة المنتج بنجاح." });
        }

        [Authorize]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] BusinessItemUpdateDto dto)
        {
            await _service.Update(id, dto, User.GetCurrentUser());
            return Ok(new { message = "تم تعديل المنتج بنجاح." });
        }

        [Authorize]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.Delete(id, User.GetCurrentUser());
            return Ok(new { message = "تم حذف المنتج بنجاح." });
        }
    }
}
