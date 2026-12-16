using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BusinessLayer.Dto
{
    public class BusinessCategoryResponseDto
    {
        public int BusinessCategoryId { get; set; }

        public int BusinessId { get; set; }

        public string CategoriesName { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
