using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class BusinessItemConfiguration : IEntityTypeConfiguration<BusinessItem>
    {
        public void Configure(EntityTypeBuilder<BusinessItem> builder)
        {
            builder.HasKey(e => e.BusinessItemId);

            builder.Property(e => e.ItemName)
                .IsRequired()
                .HasMaxLength(200);

            builder.Property(e => e.Description)
                .HasMaxLength(2000);

            builder.Property(e => e.Price)
                .HasColumnType("decimal(18, 2)");

            builder.Property(e => e.Status)
                .IsRequired()
                .HasMaxLength(20)
                .HasDefaultValue("Active");

            builder.Property(e => e.CreatedAt)
                .HasColumnType("datetime")
                .HasDefaultValueSql("(getdate())");

            builder.HasOne(d => d.BusinessCategory)
                .WithMany(p => p.BusinessItems)
                .HasForeignKey(d => d.BusinessCategoryId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_BusinessItems_BusinessCategories");
        }
    }
}
