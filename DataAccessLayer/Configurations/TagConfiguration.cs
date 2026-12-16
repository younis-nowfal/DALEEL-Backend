using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class TagConfiguration : IEntityTypeConfiguration<Tag>
    {
        public void Configure(EntityTypeBuilder<Tag> builder)
        {
            builder.HasKey(e => e.TagId);

            builder.Property(e => e.TagName)
                .IsRequired()
                .HasMaxLength(100);

            builder.HasIndex(e => e.TagName)
                .IsUnique();
        }
    }
}
