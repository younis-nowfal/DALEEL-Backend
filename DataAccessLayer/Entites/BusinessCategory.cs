using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class BusinessCategory
{
    public int BusinessCategoryId { get; set; }

    public int BusinessId { get; set; }
    public string CategoriesName { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public virtual Business Business { get; set; } = null!;

    public virtual ICollection<BusinessItem> BusinessItems { get; set; } = new List<BusinessItem>();
}
