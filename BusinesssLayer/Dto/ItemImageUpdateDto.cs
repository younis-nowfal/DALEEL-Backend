using Microsoft.AspNetCore.Http;

namespace BusinessLayer.Dto
{
    public class ItemImageUpdateDto
    {
        public IFormFile? Image { get; set; }

        public int SortOrder { get; set; }

        public bool IsPrimary { get; set; }
    }
}
