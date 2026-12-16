using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace BusinessLayer.Dto
{
    public class BusinessCreateDto
    {
        [Range(1, int.MaxValue, ErrorMessage = "يجب اختيار منطقة صالحة.")]
        public int RegionId { get; set; }

        [Required(ErrorMessage = "اسم النشاط التجاري مطلوب.")]
        [StringLength(150, ErrorMessage = "اسم النشاط التجاري يجب ألا يتجاوز 150 حرف.")]
        public string BusinessName { get; set; } = null!;

        public IFormFile? Logo { get; set; }

        [StringLength(2000, ErrorMessage = "الوصف يجب ألا يتجاوز 2000 حرف.")]
        public string Description { get; set; } = string.Empty;

        [StringLength(30, ErrorMessage = "رقم الهاتف يجب ألا يتجاوز 30 حرف.")]
        public string PhoneNumber { get; set; } = string.Empty;

        [StringLength(500, ErrorMessage = "العنوان يجب ألا يتجاوز 500 حرف.")]
        public string Address { get; set; } = string.Empty;
    }
}
