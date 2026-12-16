using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class Rating
{
    public int RatingId { get; set; }

    public int UserId { get; set; }

    public int RatedUserId { get; set; }

    public byte RatingValue { get; set; }

    public string? Comment { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual User User { get; set; } = null!;

    public virtual User RatedUser { get; set; } = null!;

}
