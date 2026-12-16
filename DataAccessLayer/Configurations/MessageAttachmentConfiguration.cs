using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class MessageAttachmentConfiguration : IEntityTypeConfiguration<MessageAttachment>
    {
        public void Configure(EntityTypeBuilder<MessageAttachment> builder)
        {
            builder.HasKey(e => e.MessageAttachmentId);

            builder.Property(e => e.FileUrl)
                .IsRequired()
                .HasMaxLength(500);

            builder.Property(e => e.FileName)
                .HasMaxLength(255);

            builder.Property(e => e.ContentType)
                .HasMaxLength(100);

            builder.HasOne(d => d.Message)
                .WithMany(p => p.MessageAttachments)
                .HasForeignKey(d => d.MessageId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_MessageAttachments_Messages");
        }
    }
}
