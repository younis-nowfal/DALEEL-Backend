using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class AdAttribute
{
    public int AdAttributeId { get; set; }

    public int AdId { get; set; }

    public string AttributeName { get; set; } = null!;

    public string AttributeValue { get; set; } = null!;

    public virtual Ad Ad { get; set; } = null!;
}
