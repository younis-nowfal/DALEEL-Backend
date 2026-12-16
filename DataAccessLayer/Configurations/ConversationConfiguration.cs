using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class ConversationConfiguration : IEntityTypeConfiguration<Conversation>
    {
        public void Configure(EntityTypeBuilder<Conversation> builder)
        {
            builder.HasKey(e => e.ConversationId);

            builder.Property(e => e.CreatedAt)
                .HasColumnType("datetime")
                .HasDefaultValueSql("(getdate())");

            builder.Property(e => e.LastMessageAt)
                .HasColumnType("datetime")
                .HasDefaultValueSql("(getdate())");

            builder.HasIndex(e => new { e.BuyerUserid, e.SellerUserid, e.AdId })
                .IsUnique();

            builder.HasIndex(e => new { e.BuyerUserid, e.SellerUserid, e.BusinessItemId })
                .IsUnique();

            builder.HasOne(d => d.Ad)
                .WithMany(p => p.Conversations)
                .HasForeignKey(d => d.AdId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Conversations_Ads");

            builder.HasOne(d => d.SellerUser)
                .WithMany(p => p.SellerConversations)
                .HasForeignKey(d => d.SellerUserid)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Conversations_Users2");

            builder.HasOne(d => d.BuyerUser)
                .WithMany(p => p.BuyerConversations)
                .HasForeignKey(d => d.BuyerUserid)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Conversations_Users1");

            builder.HasOne(d => d.BusinessItem)
                .WithMany(p => p.Conversations)
                .HasForeignKey(d => d.BusinessItemId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Conversations_BusinessItems");

        }
    }
}
