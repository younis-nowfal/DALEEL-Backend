using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class VerificationConfiguration : IEntityTypeConfiguration<Verification>
    {
        public void Configure(EntityTypeBuilder<Verification> builder)
        {
            builder.HasKey(e => e.VerificationId);

            builder.Property(e => e.Status)
                .HasMaxLength(20)
                .HasDefaultValue("Pending")
                .IsRequired();

            builder.Property(v => v.DocumentImage)
                .HasMaxLength(500)
                .IsRequired();

            builder.Property(e => e.SubmittedAt)
                .HasColumnType("datetime")
                .HasDefaultValueSql("(getdate())");

            builder.HasOne(d => d.User)
                .WithMany(p => p.Verifications)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_Verifications_Users");
        }
    }
}
