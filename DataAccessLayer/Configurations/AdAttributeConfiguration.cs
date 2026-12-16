using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class AdAttributeConfiguration : IEntityTypeConfiguration<AdAttribute>
    {
        public void Configure(EntityTypeBuilder<AdAttribute> builder)
        {
            builder.HasKey(e => e.AdAttributeId);

            builder.Property(e => e.AttributeName)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(e => e.AttributeValue)
                .IsRequired()
                .HasMaxLength(500);

            builder.HasOne(d => d.Ad)
                .WithMany(p => p.AdAttributes)
                .HasForeignKey(d => d.AdId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_AdAttributes_Ads");
        }
    }
}
