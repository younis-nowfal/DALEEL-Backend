using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class Message
{
    public int MessageId { get; set; }

    public int ConversationId { get; set; }

    public int UserId { get; set; }

    public string? MessageText { get; set; }

    public bool IsDeletedByBuyer { get; set; }

    public bool IsDeletedBySeller { get; set; }

    public DateTime SentAt { get; set; }

    public bool IsRead { get; set; }

    public virtual Conversation Conversation { get; set; } = null!;

    public virtual ICollection<MessageAttachment> MessageAttachments { get; set; } = new List<MessageAttachment>();

    public virtual User User { get; set; } = null!;
}
