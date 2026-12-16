using BusinessLayer.Common;
using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.AspNetCore.Hosting;

namespace BusinessLayer.Services
{

    public class ProfileService : IProfileService
    {
        private readonly IProfileRepository _profileRepository;
        private readonly IWebHostEnvironment _environment;

        public ProfileService(IProfileRepository profileRepository, IWebHostEnvironment environment)
        {
            _profileRepository = profileRepository;
            _environment = environment;
        }

        public async Task<ProfileResponseDto?> GetByUserId(int userId)
        {
            var profile = await _profileRepository.GetByUserId(userId);

            if (profile == null)
            {
                return new ProfileResponseDto
                {
                    ProfileId = 0,
                    UserId = userId,
                    FirstName = null,
                    LastName = null,
                    PhoneNumber = null,
                    ImageUrl = null,
                    Bio = null
                };
            }

            return new ProfileResponseDto
            {
                ProfileId = profile.ProfileId,
                UserId = profile.UserId,
                FirstName = profile.FirstName,
                LastName = profile.LastName,
                PhoneNumber = profile.PhoneNumber,
                ImageUrl = profile.ImageUrl,
                Bio = profile.Bio
            };
        }

        public async Task<string> Update(int userId, ProfileUpdateDto dto, CurrentUser actor)
        {
            Guard.EnsureSelf(userId, actor, "لا يمكنك تعديل ملف مستخدم آخر.");

            var profile = await _profileRepository.GetByUserId(userId);

            if (profile == null)
            {
                profile = new Profile { UserId = userId };
                await _profileRepository.Add(profile);
                await _profileRepository.Save();
                profile = await _profileRepository.GetByUserId(userId) ?? profile;
            }

            profile.FirstName = dto.FirstName;
            profile.LastName = dto.LastName;
            profile.PhoneNumber = dto.PhoneNumber;
            profile.Bio = dto.Bio;

            _profileRepository.Update(profile);
            await _profileRepository.Save();

            return "تم تحديث الملف الشخصي بنجاح.";
        }

        public async Task<string> UploadImage(int userId, ProfileImageDto dto, CurrentUser actor)
        {
            Guard.EnsureSelf(userId, actor, "لا يمكنك تعديل صورة مستخدم آخر.");

            var profile = await _profileRepository.GetByUserId(userId);
            if (profile == null)
            {
                profile = new Profile { UserId = userId };
                await _profileRepository.Add(profile);
                await _profileRepository.Save();
                profile = await _profileRepository.GetByUserId(userId) ?? profile;
            }

            if (dto.Image == null || dto.Image.Length == 0)
                throw new ArgumentException("يرجى اختيار صورة.");

            string extension = UploadValidator.EnsureImage(dto.Image, "الصورة");

            string folderPath = Path.Combine(
                _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"),
                "uploads",
                "profiles");

            Directory.CreateDirectory(folderPath);

            string fileName = $"{Guid.NewGuid()}{extension}";
            string filePath = Path.Combine(folderPath, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await dto.Image.CopyToAsync(stream);
            }

            string? oldImagePath = profile.ImageUrl;
            profile.ImageUrl = $"/uploads/profiles/{fileName}";

            _profileRepository.Update(profile);
            await _profileRepository.Save();

            if (!string.IsNullOrEmpty(oldImagePath))
                DeleteImageFile(oldImagePath);

            return "تم رفع الصورة بنجاح.";
        }

        public async Task<string> DeleteImage(int userId, CurrentUser actor)
        {
            Guard.EnsureSelf(userId, actor, "لا يمكنك حذف صورة مستخدم آخر.");

            var profile = await _profileRepository.GetByUserId(userId);
            if (profile == null)
                throw new KeyNotFoundException("الملف الشخصي غير موجود.");

            if (string.IsNullOrEmpty(profile.ImageUrl))
                throw new ArgumentException("لا توجد صورة لحذفها.");

            string oldImagePath = profile.ImageUrl;
            profile.ImageUrl = null;

            _profileRepository.Update(profile);
            await _profileRepository.Save();

            DeleteImageFile(oldImagePath);

            return "تم حذف الصورة بنجاح.";
        }

        private void DeleteImageFile(string imageUrl)
        {
            string fileName = Path.GetFileName(imageUrl);
            string folderPath = Path.Combine(
                _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"),
                "uploads",
                "profiles");
            string filePath = Path.Combine(folderPath, fileName);

            if (File.Exists(filePath))
                File.Delete(filePath);
        }
    }
}
