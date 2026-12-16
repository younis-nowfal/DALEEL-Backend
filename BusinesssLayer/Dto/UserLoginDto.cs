using System.ComponentModel.DataAnnotations;

namespace BusinessLayer.Dto
{
    public class LoginDto
    {
        [Required]
        public string UsernameOrEmail { get; set; } = null!;

        [Required]
        public string Password { get; set; } = null!;
    }
}
