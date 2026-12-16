using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class BusinessItem
{
    public int BusinessItemId { get; set; }

    public int BusinessCategoryId { get; set; }

    public string ItemName { get; set; } = null!;

    public string Description { get; set; } = null!;

    public decimal Price { get; set; }

    public string Status { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public virtual ICollection<Ad> Ads { get; set; } = new List<Ad>();

    public virtual BusinessCategory BusinessCategory { get; set; } = null!;

    public virtual ICollection<Conversation> Conversations { get; set; } = new List<Conversation>();

    public virtual ICollection<ItemImage> ItemImages { get; set; } = new List<ItemImage>();
}
