using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class AdFavorite
{
    public int AdFavoriteId { get; set; }

    public int UserId { get; set; }

    public int AdId { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual Ad Ad { get; set; } = null!;

    public virtual User User { get; set; } = null!;
}
