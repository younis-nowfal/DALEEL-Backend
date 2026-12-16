using DataAccessLayer.Context;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;

namespace DataAccessLayer.Repositories
{
    public class RoleRepository : GenericRepository<Role>, IRoleRepository
    {
        public RoleRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<Role?> GetByName(string roleName)
        {
            return await table.FirstOrDefaultAsync(r => r.RoleName == roleName);
        }
    }
}
