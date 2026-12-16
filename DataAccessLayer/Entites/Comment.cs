using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class Comment
{
    public int CommentId { get; set; }

    public int UserId { get; set; }

    public int AdId { get; set; }

    public string CommentText { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public virtual Ad Ad { get; set; } = null!;

    public virtual User User { get; set; } = null!;
}
