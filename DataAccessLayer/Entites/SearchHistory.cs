using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class SearchHistory
{
    public int SearchHistoryId { get; set; }

    public int UserId { get; set; }

    public string Keyword { get; set; } = null!;

    public DateTime SearchedAt { get; set; }

    public virtual User User { get; set; } = null!;
}
