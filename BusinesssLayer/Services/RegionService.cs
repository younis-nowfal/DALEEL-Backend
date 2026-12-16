using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;

namespace BusinessLayer.Services
{
    public class RegionService : IRegionService
    {
        private readonly IRegionRepository _regionRepository;
        private readonly ICityRepository _cityRepository;

        public RegionService(
            IRegionRepository regionRepository,
            ICityRepository cityRepository)
        {
            _regionRepository = regionRepository;
            _cityRepository = cityRepository;
        }

        public async Task<List<RegionResponseDto>> GetAll()
        {
            var regions = await _regionRepository.GetAll();
            return regions.Select(MapToResponseDto).ToList();
        }

        public async Task<RegionResponseDto> GetById(int id)
        {
            var region = await _regionRepository.GetById(id);
            if (region == null)
                throw new KeyNotFoundException("المنطقة غير موجودة.");

            return MapToResponseDto(region);
        }

        public async Task<List<RegionResponseDto>> GetByCityId(int cityId)
        {
            var city = await _cityRepository.GetById(cityId);
            if (city == null)
                throw new KeyNotFoundException("المدينة غير موجودة.");

            var regions = await _regionRepository.GetByCityId(cityId);
            return regions.Select(MapToResponseDto).ToList();
        }

        public async Task<string> Add(RegionCreateDto dto)
        {
            var city = await _cityRepository.GetById(dto.CityId);
            if (city == null)
                throw new KeyNotFoundException("المدينة غير موجودة.");

            string regionName = dto.RegionName.Trim();
            bool exists = await _regionRepository.ExistsByName(dto.CityId, regionName);
            if (exists)
                throw new InvalidOperationException("اسم المنطقة موجود مسبقاً داخل هذه المدينة.");

            var region = new Region
            {
                CityId = dto.CityId,
                RegionName = regionName
            };

            await _regionRepository.Add(region);
            await _regionRepository.Save();

            return "تمت إضافة المنطقة بنجاح.";
        }

        public async Task<string> Update(int id, RegionUpdateDto dto)
        {
            var region = await _regionRepository.GetById(id);
            if (region == null)
                throw new KeyNotFoundException("المنطقة غير موجودة.");

            var city = await _cityRepository.GetById(dto.CityId);
            if (city == null)
                throw new KeyNotFoundException("المدينة غير موجودة.");

            string regionName = dto.RegionName.Trim();
            bool exists = await _regionRepository.ExistsByName(dto.CityId, regionName, id);
            if (exists)
                throw new InvalidOperationException("اسم المنطقة موجود مسبقاً داخل هذه المدينة.");

            region.CityId = dto.CityId;
            region.RegionName = regionName;

            _regionRepository.Update(region);
            await _regionRepository.Save();

            return "تم تعديل المنطقة بنجاح.";
        }

        public async Task<string> Delete(int id)
        {
            var region = await _regionRepository.GetById(id);
            if (region == null)
                throw new KeyNotFoundException("المنطقة غير موجودة.");

            _regionRepository.Delete(region);
            await _regionRepository.Save();

            return "تم حذف المنطقة بنجاح.";
        }

        private static RegionResponseDto MapToResponseDto(Region region)
        {
            return new RegionResponseDto
            {
                RegionId = region.RegionId,
                CityId = region.CityId,
                RegionName = region.RegionName
            };
        }
    }
}
