namespace BusinessLayer.Dto
{
    public class BusinessItemUpdateDto
    {
        public int BusinessCategoryId { get; set; }

        public string ItemName { get; set; }

        public string Description { get; set; }

        public decimal Price { get; set; }
    }
}
