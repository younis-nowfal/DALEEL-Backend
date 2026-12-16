using System.ComponentModel.DataAnnotations;

namespace BusinessLayer.Dto
{
    public class AdAttributeCreateDto
    {
        [Required]
        [StringLength(100)]
        public string AttributeName { get; set; } = string.Empty;

        [Required]
        [StringLength(500)]
        public string AttributeValue { get; set; } = string.Empty;
    }

}
