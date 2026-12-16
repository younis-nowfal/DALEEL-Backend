using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class RatingConfiguration : IEntityTypeConfiguration<Rating>
    {
        public void Configure(EntityTypeBuilder<Rating> builder)
        {
            builder.HasKey(e => e.RatingId);

            builder.Property(e => e.RatingValue)
                .IsRequired();

            builder.Property(e => e.Comment)
                .HasMaxLength(1000);

            builder.Property(e => e.CreatedAt)
                .HasColumnType("datetime")
                .HasDefaultValueSql("(getdate())");

            builder.HasIndex(e => new { e.UserId, e.RatedUserId })
                .IsUnique()
                .HasDatabaseName("UQ_Ratings_User_RatedUser");

            builder.HasOne(d => d.User)
                .WithMany(p => p.RatingUsers)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Ratings_Users");

            builder.HasOne(d => d.RatedUser)
                .WithMany(p => p.RatingRatedUsers)
                .HasForeignKey(d => d.RatedUserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Ratings_RatedUserId");
        }
    }
}
