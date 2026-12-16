using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace BusinessLayer.Dto
{
    public class AdCreateDto
    {
        [Range(1, int.MaxValue, ErrorMessage = "يجب اختيار تصنيف صالح.")]
        public int CategoryId { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "يجب اختيار منطقة صالحة.")]
        public int RegionId { get; set; }

        public int? BusinessItemId { get; set; }

        [StringLength(200, ErrorMessage = "العنوان يجب ألا يتجاوز 200 حرف.")]
        public string? Title { get; set; }

        [Range(typeof(decimal), "0", "79228162514264337593543950335", ErrorMessage = "السعر يجب ألا يكون سالباً.")]
        public decimal? Price { get; set; }

        [StringLength(2000, ErrorMessage = "الوصف يجب ألا يتجاوز 2000 حرف.")]
        public string? Description { get; set; }

        [StringLength(5000, ErrorMessage = "المحتوى يجب ألا يتجاوز 5000 حرف.")]
        public string? Content { get; set; }

        public List<IFormFile>? Images { get; set; }

        public string? AttributesJson { get; set; }

        public List<int>? TagIds { get; set; }
    }

    public class PositiveIntegerAttribute : ValidationAttribute
    {
        public override bool IsValid(object? value)
        {
            return value is int number && number > 0;
        }
    }
}
