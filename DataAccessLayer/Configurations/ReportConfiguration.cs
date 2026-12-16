using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class ReportConfiguration : IEntityTypeConfiguration<Report>
    {
        public void Configure(EntityTypeBuilder<Report> builder)
        {
            builder.HasKey(e => e.ReportId);

            builder.Property(e => e.Reason)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(e => e.Details)
                .HasMaxLength(2000);

            builder.Property(e => e.Status)
                .IsRequired()
                .HasMaxLength(20)
                .HasDefaultValue("Pending");

            builder.Property(e => e.CreatedAt)
                .HasColumnType("datetime")
                .HasDefaultValueSql("(getdate())");

            builder.HasOne(e => e.Ad)
                .WithMany(e => e.Reports)
                .HasForeignKey(e => e.AdId)
                .OnDelete(DeleteBehavior.NoAction)
                .HasConstraintName("FK_Reports_Ads");

            builder.HasOne(e => e.User)
                .WithMany(u => u.Reports)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.NoAction)
                .HasConstraintName("FK_Reports_Users");

            builder.HasOne(e => e.ReportedUser)
                .WithMany()
                .HasForeignKey(e => e.ReportedUserId)
                .OnDelete(DeleteBehavior.NoAction)
                .HasConstraintName("FK_Reports_ReportedUsers");
        }
    }
}
