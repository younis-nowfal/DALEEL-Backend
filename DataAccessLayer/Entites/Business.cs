using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class Business
{
    public int BusinessId { get; set; }

    public int UserId { get; set; }

    public int RegionId { get; set; }

    public string BusinessName { get; set; } = null!;

    public string? Logo { get; set; }
    public string? Description { get; set; }

    public string? PhoneNumber { get; set; }

    public string? Address { get; set; }

    public string Status { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public virtual ICollection<BusinessCategory> BusinessCategories { get; set; } = new List<BusinessCategory>();

    public virtual Region Region { get; set; } = null!;

    public virtual User User { get; set; } = null!;

}
