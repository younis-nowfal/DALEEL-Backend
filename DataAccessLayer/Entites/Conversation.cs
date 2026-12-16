using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class Conversation
{
    public int ConversationId { get; set; }

    public int BuyerUserid { get; set; }

    public int SellerUserid { get; set; }

    public int? BusinessItemId { get; set; }

    public int? AdId { get; set; }

    public bool IsDeletedByBuyer { get; set; }

    public bool IsDeletedBySeller { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime LastMessageAt { get; set; }

    public virtual Ad? Ad { get; set; }

    public virtual BusinessItem? BusinessItem { get; set; }

    public virtual ICollection<Message> Messages { get; set; } = new List<Message>();
    public virtual User SellerUser { get; set; } = null!;

    public virtual User BuyerUser { get; set; } = null!;
}
