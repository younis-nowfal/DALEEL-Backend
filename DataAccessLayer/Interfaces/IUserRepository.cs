using DataAccessLayer.Entites;

namespace DataAccessLayer.Interfaces
{
    public interface IUserRepository : IGenericRepository<User>
    {
        Task<User?> GetByEmail(string email);
        Task<User?> GetByUsername(string username);
    }
}
