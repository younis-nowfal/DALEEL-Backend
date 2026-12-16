using System;
using System.Collections.Generic;

namespace BusinessLayer.Dto
{
    public class BusinessItemResponseDto
    {
        public int BusinessItemId { get; set; }
        public int BusinessCategoryId { get; set; }

        public string ItemName { get; set; }

        public string Description { get; set; }

        public decimal Price { get; set; }

        public string Status { get; set; }

        public DateTime CreatedAt { get; set; }

        public List<string> ImageUrls { get; set; } = new List<string>();
    }

}
