using BusinessLayer.Common;
using BusinessLayer.Dto;

namespace BusinessLayer.Interfaces
{
    public interface IProfileService
    {
        Task<ProfileResponseDto?> GetByUserId(int userId);

        Task<string> Update(int userId, ProfileUpdateDto dto, CurrentUser actor);

        Task<string> UploadImage(int userId, ProfileImageDto dto, CurrentUser actor);

        Task<string> DeleteImage(int userId, CurrentUser actor);
    }
}
