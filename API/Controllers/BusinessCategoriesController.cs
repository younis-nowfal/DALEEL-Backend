using ApiLayer.Extensions;
using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ApiLayer.Controllers
{
    [Route("api/business-categories")]
    [ApiController]
    public class BusinessCategoriesController : ControllerBase
    {
        private readonly IBusinessCategoryService _service;

        public BusinessCategoriesController(IBusinessCategoryService service)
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
        [HttpGet("business/{businessId:int}")]
        public async Task<IActionResult> GetByBusinessId(int businessId)
        {
            var result = await _service.GetByBusinessId(businessId);
            return Ok(result);
        }

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> Add([FromBody] BusinessCategoryCreateDto dto)
        {
            await _service.Add(dto, User.GetCurrentUser());
            return StatusCode(StatusCodes.Status201Created, new { message = "تمت إضافة القسم بنجاح." });
        }

        [Authorize]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] BusinessCategoryUpdateDto dto)
        {
            await _service.Update(id, dto, User.GetCurrentUser());
            return Ok(new { message = "تم تعديل القسم بنجاح." });
        }

        [Authorize]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.Delete(id, User.GetCurrentUser());
            return Ok(new { message = "تم حذف القسم بنجاح." });
        }
    }
}
