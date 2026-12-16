namespace BusinessLayer.Dto
{
    public class UserResponseDto
    {
        public int UserId { get; set; }

        public int RoleId { get; set; }

        public string RoleName { get; set; } = null!;

        public string Username { get; set; } = null!;

        public string Email { get; set; } = null!;

        public string AccountType { get; set; } = null!;

        public string Status { get; set; } = null!;

        public DateTime? CreatedAt { get; set; }
    }
}
