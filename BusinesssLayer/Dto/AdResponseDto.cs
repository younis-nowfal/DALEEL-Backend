using System;
using System.Collections.Generic;

namespace BusinessLayer.Dto
{
    public class AdResponseDto
    {
        public int AdId { get; set; }
        public int UserId { get; set; }

        public int CategoryId { get; set; }

        public int RegionId { get; set; }

        public int? BusinessItemId { get; set; }

        public string? Title { get; set; }

        public decimal? Price { get; set; }

        public string? Description { get; set; }

        public string? Content { get; set; }

        public string Status { get; set; } = string.Empty;

        public DateTime ExpiresAt { get; set; }

        public DateTime CreatedAt { get; set; }

        public List<string> ImageUrls { get; set; } = new List<string>();
    }
}
