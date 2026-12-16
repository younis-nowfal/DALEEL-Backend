using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class Tag
{
    public int TagId { get; set; }

    public string TagName { get; set; } = null!;

    public virtual ICollection<AdTag> AdTags { get; set; } = new List<AdTag>();
}
