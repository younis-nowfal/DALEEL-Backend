using ApiLayer.Extensions;
using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ApiLayer.Controllers
{
    [Route("api/businesses")]
    [ApiController]
    public class BusinessesController : ControllerBase
    {
        private readonly IBusinessService _service;

        public BusinessesController(IBusinessService service)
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
        [HttpGet("user/{userId:int}")]
        public async Task<IActionResult> GetByUserId(int userId)
        {
            var result = await _service.GetByUserId(userId);
            return Ok(result);
        }

        [AllowAnonymous]
        [HttpGet("region/{regionId:int}")]
        public async Task<IActionResult> GetByRegionId(int regionId)
        {
            var result = await _service.GetByRegionId(regionId);
            return Ok(result);
        }

        [AllowAnonymous]
        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string keyword)
        {
            var result = await _service.Search(keyword);
            return Ok(result);
        }

        [Authorize]
        [HttpPost]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> Add([FromForm] BusinessCreateDto dto)
        {
            var result = await _service.Add(dto, User.GetCurrentUser());
            return StatusCode(StatusCodes.Status201Created, new { message = result });
        }

        [Authorize]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] BusinessUpdateDto dto)
        {
            var result = await _service.Update(id, dto, User.GetCurrentUser());
            return Ok(new { message = result });
        }

        [Authorize]
        [HttpPut("{id:int}/logo")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UpdateLogo(int id, [FromForm] BusinessLogoUpdateDto dto)
        {
            var result = await _service.UpdateLogo(id, dto, User.GetCurrentUser());
            return Ok(new { message = result });
        }

        [Authorize]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _service.Delete(id, User.GetCurrentUser());
            return Ok(new { message = result });
        }
    }
}
