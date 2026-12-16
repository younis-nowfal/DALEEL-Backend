using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class AdConfiguration : IEntityTypeConfiguration<Ad>
    {
        public void Configure(EntityTypeBuilder<Ad> builder)
        {
            builder.HasKey(e => e.AdId);

            builder.Property(e => e.Price)
                .HasColumnType("decimal(18, 2)");

            builder.Property(e => e.Description)
                .HasMaxLength(4000);

            builder.Property(e => e.Content)
                .HasMaxLength(4000);

            builder.Property(e => e.CreatedAt)
                .HasColumnType("datetime")
                .HasDefaultValueSql("(getdate())");

            builder.Property(s => s.Status)
            .HasMaxLength(20)
            .HasDefaultValue("Active")
            .IsRequired();

            builder.Property(e => e.ExpiresAt)
                .HasColumnType("datetime");

            builder.HasOne(d => d.User)
                .WithMany(p => p.Ads)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Ads_Users");

            builder.HasOne(d => d.Category)
                .WithMany(p => p.Ads)
                .HasForeignKey(d => d.CategoryId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Ads_Categories");

            builder.HasOne(d => d.Region)
                .WithMany(p => p.Ads)
                .HasForeignKey(d => d.RegionId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Ads_Regions");

            builder.HasOne(d => d.BusinessItem)
                .WithMany(p => p.Ads)
                .HasForeignKey(d => d.BusinessItemId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Ads_BusinessItems");
        }
    }
}
