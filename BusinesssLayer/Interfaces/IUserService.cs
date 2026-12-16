using BusinessLayer.Dto;

namespace BusinessLayer.Interfaces
{
    public interface IUserService
    {
        Task<string> Register(RegisterDto dto);
        Task<LoginResponseDto> Login(LoginDto dto);
    }
}
