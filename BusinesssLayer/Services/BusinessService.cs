using BusinessLayer.Common;
using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.AspNetCore.Hosting;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace BusinessLayer.Services
{
    public class BusinessService : IBusinessService
    {
        private readonly IBusinessRepository _repository;
        private readonly IRegionRepository _regionRepository;
        private readonly IUserRepository _userRepository;
        private readonly IWebHostEnvironment _environment;

        public BusinessService(
            IBusinessRepository repository,
            IWebHostEnvironment environment,
            IRegionRepository regionRepository,
            IUserRepository userRepository)
        {
            _repository = repository;
            _environment = environment;
            _regionRepository = regionRepository;
            _userRepository = userRepository;
        }

        public async Task<List<BusinessResponseDto>> GetAll()
        {
            var businesses = await _repository.GetAll();

            return businesses
                .Select(MapToDto)
                .ToList();
        }

        public async Task<BusinessResponseDto> GetById(int id)
        {
            var business = await _repository.GetById(id);

            if (business == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            return MapToDto(business);
        }

        public async Task<BusinessResponseDto> GetByUserId(int userId)
        {
            var business = await _repository.GetByUserId(userId);

            if (business == null)
                throw new KeyNotFoundException("لا توجد منشأة لهذا المستخدم.");

            return MapToDto(business);
        }

        public async Task<List<BusinessResponseDto>> GetByRegionId(int regionId)
        {
            var businesses = await _repository.GetByRegionId(regionId);

            return businesses
                .Select(MapToDto)
                .ToList();
        }

        public async Task<List<BusinessResponseDto>> Search(string keyword)
        {
            var businesses = await _repository.Search(keyword);

            return businesses
                .Select(MapToDto)
                .ToList();
        }

        public async Task<string> Add(BusinessCreateDto dto, CurrentUser actor)
        {
            var user = await _userRepository.GetById(actor.UserId);

            if (user == null)
                throw new KeyNotFoundException("المستخدم غير موجود.");

            var region = await _regionRepository.GetById(dto.RegionId);

            if (await _repository.IsUserHasBussiness(actor.UserId))
                throw new InvalidOperationException("لديك منشأة بالفعل.");

            if (region == null)
                throw new KeyNotFoundException("المنطقة غير موجودة.");

            string? logoPath = null;
            string? logoUrl = null;

            if (dto.Logo != null)
            {

                string extension = UploadValidator.EnsureImage(dto.Logo, "الشعار");

                string folderPath = GetLogoFolderPath();

                Directory.CreateDirectory(folderPath);

                string fileName = Guid.NewGuid().ToString() + extension;

                logoPath = Path.Combine(folderPath, fileName);

                using (var stream = new FileStream(logoPath, FileMode.Create))
                {
                    await dto.Logo.CopyToAsync(stream);
                }

                logoUrl = "/uploads/businesses/" + fileName;
            }

            var business = new Business
            {
                UserId = actor.UserId,
                RegionId = dto.RegionId,
                BusinessName = dto.BusinessName,
                Logo = logoUrl,
                Description = dto.Description,
                PhoneNumber = dto.PhoneNumber,
                Address = dto.Address,
                Status = "Active",
                CreatedAt = DateTime.Now
            };

            try
            {
                await _repository.Add(business);
                await _repository.Save();
            }
            catch
            {
                if (logoPath != null && File.Exists(logoPath))
                    File.Delete(logoPath);

                throw;
            }

            return "تمت إضافة المنشأة بنجاح.";
        }

        public async Task<string> Update(int id, BusinessUpdateDto dto, CurrentUser actor)
        {
            var business = await _repository.GetById(id);

            if (business == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            Guard.EnsureOwner(business.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية تعديل هذا النشاط التجاري.");

            var region = await _regionRepository.GetById(dto.RegionId);

            if (region == null)
                throw new KeyNotFoundException("المنطقة غير موجودة.");

            business.RegionId = dto.RegionId;
            business.BusinessName = dto.BusinessName;
            business.Description = dto.Description;
            business.PhoneNumber = dto.PhoneNumber;
            business.Address = dto.Address;

            _repository.Update(business);

            await _repository.Save();

            return "تم تعديل بيانات المنشأة بنجاح.";
        }

        public async Task<string> UpdateLogo(int id, BusinessLogoUpdateDto dto, CurrentUser actor)
        {
            var business = await _repository.GetById(id);

            if (business == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            Guard.EnsureOwner(business.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية تعديل شعار هذا النشاط التجاري.");

            if (dto == null)
                throw new ArgumentException("يرجى اختيار الشعار الجديد.");

            string extension = UploadValidator.EnsureImage(dto.Logo, "الشعار");

            string folderPath = GetLogoFolderPath();

            Directory.CreateDirectory(folderPath);

            string fileName = Guid.NewGuid().ToString() + extension;

            string newLogoPath = Path.Combine(folderPath, fileName);

            string? oldLogoUrl = business.Logo;

            using (var stream = new FileStream(newLogoPath, FileMode.Create))
            {
                await dto.Logo.CopyToAsync(stream);
            }

            business.Logo = "/uploads/businesses/" + fileName;

            _repository.Update(business);

            try
            {
                await _repository.Save();
            }
            catch
            {
                if (File.Exists(newLogoPath))
                    File.Delete(newLogoPath);

                throw;
            }

            DeleteLogoFile(oldLogoUrl);

            return "تم تعديل شعار المنشأة بنجاح.";
        }

        public async Task<string> Delete(int id, CurrentUser actor)
        {
            var business = await _repository.GetById(id);

            if (business == null)
                throw new KeyNotFoundException("المنشأة غير موجودة.");

            Guard.EnsureOwner(business.UserId == actor.UserId, actor.IsAdmin, "لا تملك صلاحية حذف هذا النشاط التجاري.");

            string? logoUrl = business.Logo;

            _repository.Delete(business);

            await _repository.Save();

            DeleteLogoFile(logoUrl);

            return "تم حذف المنشأة بنجاح.";
        }

        private string GetLogoFolderPath()
        {
            if (string.IsNullOrWhiteSpace(_environment.WebRootPath))
                throw new Exception("تعذر تحديد مسار مجلد wwwroot.");

            return Path.Combine(_environment.WebRootPath, "uploads", "businesses");
        }

        private void DeleteLogoFile(string? logoUrl)
        {
            if (string.IsNullOrWhiteSpace(logoUrl))
                return;

            string fileName = Path.GetFileName(logoUrl);

            string filePath = Path.Combine(GetLogoFolderPath(), fileName);

            if (File.Exists(filePath))
                File.Delete(filePath);
        }

        private static BusinessResponseDto MapToDto(Business business)
        {
            return new BusinessResponseDto
            {
                BusinessId = business.BusinessId,
                UserId = business.UserId,
                RegionId = business.RegionId,
                BusinessName = business.BusinessName,
                Logo = business.Logo,
                Description = business.Description,
                PhoneNumber = business.PhoneNumber,
                Address = business.Address,
                Status = business.Status,
                CreatedAt = business.CreatedAt
            };
        }
    }
}
