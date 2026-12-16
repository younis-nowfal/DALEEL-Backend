using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class Request
{
    public int RequestId { get; set; }

    public int UserId { get; set; }

    public int CategoryId { get; set; }

    public int RegionId { get; set; }

    public string Title { get; set; } = null!;

    public string? Description { get; set; }

    public string Status { get; set; } = null!;

    public DateTime CreatedAt { get; set; }
    public DateTime ExpiresAt { get; set; }

    public virtual Category Category { get; set; } = null!;

    public virtual Region Region { get; set; } = null!;

    public virtual User User { get; set; } = null!;
}
