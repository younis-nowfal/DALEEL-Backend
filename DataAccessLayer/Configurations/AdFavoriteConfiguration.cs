using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class AdFavoriteConfiguration : IEntityTypeConfiguration<AdFavorite>
    {
        public void Configure(EntityTypeBuilder<AdFavorite> builder)
        {
            builder.HasKey(e => e.AdFavoriteId);

            builder.Property(e => e.CreatedAt)
                .HasColumnType("datetime")
                .HasDefaultValueSql("(getdate())");

            builder.HasIndex(e => new { e.AdId, e.UserId })
                .IsUnique()
                .HasDatabaseName("UQ_AdFavorites");

            builder.HasOne(d => d.Ad)
                .WithMany(p => p.AdFavorites)
                .HasForeignKey(d => d.AdId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_AdFavorites_Ads");

            builder.HasOne(d => d.User)
                .WithMany(p => p.AdFavorites)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_AdFavorites_Users");
        }
    }
}
