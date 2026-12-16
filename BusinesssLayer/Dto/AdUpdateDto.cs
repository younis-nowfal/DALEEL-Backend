using System.ComponentModel.DataAnnotations;

namespace BusinessLayer.Dto
{
    public class AdUpdateDto
    {
        [Required(ErrorMessage = "معرف التصنيف مطلوب")]
        [Range(1, int.MaxValue, ErrorMessage = "معرف التصنيف غير صالح")]
        public int CategoryId { get; set; }
        [Required(ErrorMessage = "معرف المنطقة مطلوب")]
        [Range(1, int.MaxValue, ErrorMessage = "معرف المنطقة غير صالح")]
        public int RegionId { get; set; }
        public int? BusinessItemId { get; set; }

        [StringLength(200, ErrorMessage = "العنوان يجب ألا يتجاوز 200 حرف")]
        public string? Title { get; set; }

        [Range(typeof(decimal), "0", "79228162514264337593543950335", ErrorMessage = "السعر يجب ألا يكون سالبًا")]
        public decimal? Price { get; set; }

        [StringLength(2000, ErrorMessage = "الوصف يجب ألا يتجاوز 2000 حرف")]
        public string? Description { get; set; }

        [StringLength(5000, ErrorMessage = "محتوى الإعلان يجب ألا يتجاوز 5000 حرف")]
        public string? Content { get; set; }
    }

}
