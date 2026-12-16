using System.ComponentModel.DataAnnotations;

namespace BusinessLayer.Dto
{
    public class ProfileUpdateDto
    {
        [StringLength(100)]
        public string? FirstName { get; set; }

        [StringLength(100)]
        public string? LastName { get; set; }

        [StringLength(30)]
        public string? PhoneNumber { get; set; }

        [StringLength(1000)]
        public string? Bio { get; set; }
    }
}
