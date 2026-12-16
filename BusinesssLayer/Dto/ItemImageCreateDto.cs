using Microsoft.AspNetCore.Http;

namespace BusinessLayer.Dto
{
    public class ItemImageCreateDto
    {
        public int BusinessItemId { get; set; }

        public IFormFile Image { get; set; }
    }
}
