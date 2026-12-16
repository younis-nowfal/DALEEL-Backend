using DataAccessLayer.Entites;

namespace BusinessLayer.Interfaces
{
    public interface IJwtService
    {

        (string Token, DateTime ExpiresAt) GenerateToken(User user, string roleName);
    }
}
