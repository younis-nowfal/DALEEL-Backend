using Microsoft.AspNetCore.Http;

namespace BusinessLayer.Dto
{
    public class BusinessLogoUpdateDto
    {
        public IFormFile Logo { get; set; }
    }
}
