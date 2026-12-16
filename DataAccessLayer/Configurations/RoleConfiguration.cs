using DataAccessLayer.Entites;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DataAccessLayer.Configurations
{
    public class RoleConfiguration : IEntityTypeConfiguration<Role>
    {
        public void Configure(EntityTypeBuilder<Role> builder)
        {
            builder.HasKey(e => e.RoleId);
            builder.Property(e => e.RoleName).IsRequired().HasMaxLength(50);

            builder.HasIndex(e => e.RoleName).IsUnique().HasDatabaseName("UQ_Roles_RoleName");
        }
    }
}
