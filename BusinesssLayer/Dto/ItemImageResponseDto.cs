namespace BusinessLayer.Dto
{
    public class ItemImageResponseDto
    {
        public int BusinessImageId { get; set; }

        public int BusinessItemId { get; set; }

        public string ImageUrl { get; set; }

        public int SortOrder { get; set; }

        public bool IsPrimary { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
