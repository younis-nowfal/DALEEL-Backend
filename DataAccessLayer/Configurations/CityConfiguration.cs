using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class CityConfiguration : IEntityTypeConfiguration<City>
    {
        public void Configure(EntityTypeBuilder<City> builder)
        {
            builder.HasKey(e => e.CityId);

            builder.Property(e => e.CityName)
                .IsRequired()
                .HasMaxLength(150);

            builder.HasIndex(e => e.CityName)
                .IsUnique()
                .HasDatabaseName("UQ_Cities_CityName");
        }
    }
}
