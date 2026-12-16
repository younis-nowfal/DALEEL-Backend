using System;

namespace DataAccessLayer.Entites
{
    public partial class Report
    {
        public int ReportId { get; set; }

        public int UserId { get; set; }

        public int? AdId { get; set; }

        public int? ReportedUserId { get; set; }

        public string Reason { get; set; } = null!;

        public string? Details { get; set; }

        public string Status { get; set; } = null!;

        public DateTime CreatedAt { get; set; }

        public virtual User User { get; set; } = null!;

        public virtual Ad? Ad { get; set; }

        public virtual User? ReportedUser { get; set; }
    }
}
