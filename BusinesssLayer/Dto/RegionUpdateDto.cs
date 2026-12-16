using System.ComponentModel.DataAnnotations;

namespace BusinessLayer.Dto
{
    public class RegionUpdateDto
    {
        [Range(1, int.MaxValue, ErrorMessage = "معرف المدينة غير صالح")]
        public int CityId { get; set; }

        [Required(ErrorMessage = "اسم المنطقة مطلوب")]
        [StringLength(100, MinimumLength = 2, ErrorMessage = "اسم المنطقة يجب أن يكون بين حرفين و100 حرف")]
        public string RegionName { get; set; } = null!;
    }
}
