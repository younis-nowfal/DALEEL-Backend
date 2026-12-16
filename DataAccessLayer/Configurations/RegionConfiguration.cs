using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class RegionConfiguration : IEntityTypeConfiguration<Region>
    {
        public void Configure(EntityTypeBuilder<Region> builder)
        {
            builder.HasKey(e => e.RegionId);

            builder.Property(e => e.RegionName)
                .IsRequired()
                .HasMaxLength(150);

            builder.HasIndex(e => new { e.RegionName, e.CityId })
                .IsUnique();

            builder.HasOne(d => d.City)
                .WithMany(p => p.Regions)
                .HasForeignKey(d => d.CityId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Regions_Cities");
        }
    }
}
