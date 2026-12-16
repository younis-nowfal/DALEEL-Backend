using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class ItemImageConfiguration : IEntityTypeConfiguration<ItemImage>
    {
        public void Configure(EntityTypeBuilder<ItemImage> builder)
        {
            builder.HasKey(e => e.BusinessImageId);

            builder.Property(e => e.ImageUrl)
                .IsRequired()
                .HasMaxLength(500);

            builder.Property(e => e.SortOrder)
                .HasDefaultValue(0);

            builder.Property(e => e.IsPrimary)
                .HasDefaultValue(false);

            builder.HasOne(d => d.BusinessItem)
                .WithMany(p => p.ItemImages)
                .HasForeignKey(d => d.BusinessItemId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_BusinessImages_BusinessItems");
        }
    }
}
