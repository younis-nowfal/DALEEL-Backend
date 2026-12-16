using Microsoft.AspNetCore.Http;
using System.Collections.Generic;

namespace BusinessLayer.Dto
{
    public class BusinessItemCreateDto
    {
        public int BusinessCategoryId { get; set; }

        public string ItemName { get; set; }

        public string Description { get; set; }

        public decimal Price { get; set; }

        public List<IFormFile> Images { get; set; } = new List<IFormFile>();
    }
}
