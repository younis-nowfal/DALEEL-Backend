using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class News
{
    public int NewsId { get; set; }

    public int UserId { get; set; }

    public string Title { get; set; } = null!;

    public string? Content { get; set; }

    public string Status { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public virtual User User { get; set; } = null!;
}
