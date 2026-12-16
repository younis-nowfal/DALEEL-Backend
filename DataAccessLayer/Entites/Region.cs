using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class Region
{
    public int RegionId { get; set; }

    public int CityId { get; set; }

    public string RegionName { get; set; } = null!;

    public virtual ICollection<Ad> Ads { get; set; } = new List<Ad>();

    public virtual ICollection<Business> Businesses { get; set; } = new List<Business>();

    public virtual City City { get; set; } = null!;

    public virtual ICollection<Request> Requests { get; set; } = new List<Request>();
}
