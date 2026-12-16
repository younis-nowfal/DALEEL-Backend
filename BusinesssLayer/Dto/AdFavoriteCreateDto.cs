using System.ComponentModel.DataAnnotations;

namespace BusinessLayer.Dto
{
    public class AdFavoriteCreateDto
    {
        [Range(1, int.MaxValue, ErrorMessage = "يجب تحديد إعلان صالح.")]
        public int AdId { get; set; }
    }
}
