using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class FollowConfiguration : IEntityTypeConfiguration<Follow>
    {
        public void Configure(EntityTypeBuilder<Follow> builder)
        {
            builder.HasKey(e => e.FollowId);

            builder.Property(e => e.CreatedAt)
                .HasColumnType("datetime")
                .HasDefaultValueSql("(getdate())");

            builder.HasIndex(e => new { e.FollowerUserId, e.FollowingUserId })
                .IsUnique()
                .HasDatabaseName("UQ_Follows_Follower_Following");

            builder.HasOne(d => d.FollowerUser)
                .WithMany(p => p.FollowFollowerUsers)
                .HasForeignKey(d => d.FollowerUserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Follows_Users");

            builder.HasOne(d => d.FollowingUser)
                .WithMany(p => p.FollowFollowingUsers)
                .HasForeignKey(d => d.FollowingUserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Follows_Users1");

            builder.ToTable(t => t.HasCheckConstraint("Check-k", "FollowerUserId <> FollowingUserId"));

        }
    }
}
