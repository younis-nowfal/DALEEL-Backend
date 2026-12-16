using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class AdTagConfiguration : IEntityTypeConfiguration<AdTag>
    {
        public void Configure(EntityTypeBuilder<AdTag> builder)
        {
            builder.HasKey(e => e.AdTagId);

            builder.HasIndex(e => new { e.AdId, e.TagId })
                .IsUnique()
                .HasDatabaseName("UQ_AdTags_Ad_Tag");

            builder.HasOne(d => d.Ad)
                .WithMany(p => p.AdTags)
                .HasForeignKey(d => d.AdId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_AdTags_Ads");

            builder.HasOne(d => d.Tag)
                .WithMany(p => p.AdTags)
                .HasForeignKey(d => d.TagId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_AdTags_Tags");
        }
    }
}
