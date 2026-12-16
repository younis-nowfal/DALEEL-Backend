using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class ProfileConfiguration : IEntityTypeConfiguration<Profile>
    {
        public void Configure(EntityTypeBuilder<Profile> builder)
        {
            builder.HasKey(e => e.ProfileId);
            builder.Property(e => e.ImageUrl).HasMaxLength(500);
            builder.Property(e => e.Bio).HasMaxLength(1000);
            builder.Property(e => e.FirstName).HasMaxLength(100);
            builder.Property(e => e.LastName).HasMaxLength(100);
            builder.Property(e => e.PhoneNumber).HasMaxLength(30);

            builder.HasIndex(e => e.UserId).IsUnique().HasDatabaseName("UQ_Profiles_UserId");

            builder.HasOne(d => d.User).WithOne(p => p.Profile)
                .HasForeignKey<Profile>(d => d.UserId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_Profiles_Users");
        }
    }
}
