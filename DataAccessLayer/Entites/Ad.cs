using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DataAccessLayer.Entites;

public partial class Ad
{
    public int AdId { get; set; }

    public int UserId { get; set; }

    public int CategoryId { get; set; }

    public int RegionId { get; set; }

    public int? BusinessItemId { get; set; }

    public string? Title { get; set; }
    public decimal? Price { get; set; }
    public string? Description { get; set; }
    public string? Content { get; set; }
    public string Status { get; set; } = null!;

    public DateTime ExpiresAt { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual ICollection<AdAttribute> AdAttributes { get; set; } = new List<AdAttribute>();

    public virtual ICollection<AdFavorite> AdFavorites { get; set; } = new List<AdFavorite>();

    public virtual ICollection<AdImage> AdImages { get; set; } = new List<AdImage>();

    public virtual ICollection<AdTag> AdTags { get; set; } = new List<AdTag>();

    public virtual BusinessItem? BusinessItem { get; set; }

    public virtual Category Category { get; set; } = null!;

    public virtual ICollection<Comment> Comments { get; set; } = new List<Comment>();

    public virtual ICollection<Conversation> Conversations { get; set; } = new List<Conversation>();

    public virtual Region Region { get; set; } = null!;

    public virtual ICollection<Report> Reports { get; set; } = new List<Report>();

    public virtual User User { get; set; } = null!;
}
