using System;
using System.Collections.Generic;

namespace DataAccessLayer.Entites;

public partial class MessageAttachment
{
    public int MessageAttachmentId { get; set; }

    public int MessageId { get; set; }

    public string FileUrl { get; set; } = null!;

    public string? FileName { get; set; }

    public string? ContentType { get; set; }

    public int? FileSizeBytes { get; set; }

    public bool IsDeletedByBuyer { get; set; }

    public bool IsDeletedBySeller { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual Message Message { get; set; } = null!;
}
