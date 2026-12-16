
namespace BusinessLayer.Dto
{
    public class AdFavoriteResponseDto
    {
        public int AdFavoriteId { get; set; }
        public int UserId { get; set; }
        public int AdId { get; set; }
        public DateTime CreatedAt { get; set; }
        public string? AdTitle { get; set; }
        public decimal? AdPrice { get; set; }
        public string? AdDescription { get; set; }
    }
}
