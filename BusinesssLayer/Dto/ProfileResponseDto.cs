namespace BusinessLayer.Dto
{
    public class ProfileResponseDto
    {
        public int ProfileId { get; set; }

        public int UserId { get; set; }

        public string? FirstName { get; set; }

        public string? LastName { get; set; }

        public string? PhoneNumber { get; set; }

        public string? ImageUrl { get; set; }

        public string? Bio { get; set; }
    }
}
