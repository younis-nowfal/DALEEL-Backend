using DataAccessLayer.Entites;

namespace DataAccessLayer.Interfaces
{
    public interface IProfileRepository : IGenericRepository<Profile>
    {
        Task<Profile?> GetByUserId(int userId);
    }
}
