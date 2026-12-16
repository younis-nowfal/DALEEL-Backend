using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class UserConfiguration : IEntityTypeConfiguration<User>
    {
        public void Configure(EntityTypeBuilder<User> builder)
        {
            builder.HasKey(e => e.UserId);

            builder.Property(e => e.Username)
                .HasMaxLength(50)
                .IsRequired();

            builder.HasIndex(e => e.Username)
            .IsUnique();

            builder.Property(e => e.CreatedAt)
            .HasColumnType("datetime")
            .HasDefaultValueSql("(getdate())");

            builder.Property(e => e.Email)
            .IsRequired()
            .HasMaxLength(256);

            builder.HasIndex(e => e.Email)
            .IsUnique();

            builder.Property(e => e.Password)
            .IsRequired()
            .HasMaxLength(255);

            builder.Property(e => e.Status)
            .IsRequired()
            .HasMaxLength(20)
            .HasDefaultValue("Active");

            builder.Property(e => e.AccountType)
                .IsRequired()
                .HasMaxLength(30)
                .HasDefaultValue("PersonalUser");

            builder.HasOne(d => d.Role).WithMany(p => p.Users)
                .HasForeignKey(d => d.RoleId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Users_Roles");
        }
    }
}
