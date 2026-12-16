using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class ItemImage
{
    public int BusinessImageId { get; set; }

    public int BusinessItemId { get; set; }

    public string ImageUrl { get; set; } = null!;

    public int SortOrder { get; set; }

    public bool IsPrimary { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual BusinessItem BusinessItem { get; set; } = null!;
}
