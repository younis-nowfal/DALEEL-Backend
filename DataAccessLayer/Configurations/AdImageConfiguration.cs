using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class AdImageConfiguration : IEntityTypeConfiguration<AdImage>
    {
        public void Configure(EntityTypeBuilder<AdImage> builder)
        {
            builder.HasKey(e => e.AdImageId);

            builder.Property(e => e.ImageUrl)
                .IsRequired()
                .HasMaxLength(500);

            builder.Property(e => e.SortOrder)
                .HasDefaultValue(0);

            builder.Property(e => e.IsPrimary)
                .HasDefaultValue(false);

            builder.HasOne(d => d.Ad)
                .WithMany(p => p.AdImages)
                .HasForeignKey(d => d.AdId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_AdImages_Ads");
        }
    }
}
