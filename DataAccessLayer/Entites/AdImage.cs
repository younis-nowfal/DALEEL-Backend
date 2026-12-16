using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class AdImage
{
    public int AdImageId { get; set; }

    public int AdId { get; set; }

    public string ImageUrl { get; set; } = null!;

    public int SortOrder { get; set; }

    public bool IsPrimary { get; set; }

    public virtual Ad Ad { get; set; } = null!;
}
