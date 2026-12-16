using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class Verification
{
    public int VerificationId { get; set; }

    public int UserId { get; set; }

    public string DocumentImage { get; set; } = null!;

    public string Status { get; set; } = null!;

    public DateTime SubmittedAt { get; set; }

    public virtual User? User { get; set; }
}
