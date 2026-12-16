using BusinessLayer.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace ApiLayer.Controllers
{
    [Route("api/categories")]
    [ApiController]
    public class CategoriesController : ControllerBase
    {
        private readonly ICategoryService _service;

        public CategoriesController(ICategoryService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _service.GetAll());
        }

        [HttpGet("main")]
        public async Task<IActionResult> GetMainCategories()
        {
            return Ok(await _service.GetMainCategories());
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            return Ok(await _service.GetById(id));
        }

        [HttpGet("{parentCategoryId:int}/children")]
        public async Task<IActionResult> GetChildren(int parentCategoryId)
        {
            return Ok(await _service.GetChildren(parentCategoryId));
        }
    }
}
