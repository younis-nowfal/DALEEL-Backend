using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class BusinessCategoryConfiguration : IEntityTypeConfiguration<BusinessCategory>
    {
        public void Configure(EntityTypeBuilder<BusinessCategory> builder)
        {
            builder.HasKey(e => e.BusinessCategoryId);

            builder.Property(e => e.CategoriesName)
                .IsRequired()
                .HasMaxLength(150);

            builder.Property(e => e.CreatedAt)
                .HasColumnType("datetime")
                .HasDefaultValueSql("(getdate())");

            builder.HasOne(d => d.Business)
                .WithMany(p => p.BusinessCategories)
                .HasForeignKey(d => d.BusinessId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_BusinessCategories_Businesses");
        }
    }
}
