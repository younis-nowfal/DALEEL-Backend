using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace BusinessLayer.Dto
{
    public class ProfileImageDto
    {
        [Required]
        public IFormFile Image { get; set; } = null!;
    }
}
