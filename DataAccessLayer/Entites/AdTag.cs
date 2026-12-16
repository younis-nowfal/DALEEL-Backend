using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class AdTag
{
    public int AdTagId { get; set; }

    public int AdId { get; set; }

    public int TagId { get; set; }

    public virtual Ad Ad { get; set; } = null!;

    public virtual Tag Tag { get; set; } = null!;
}
