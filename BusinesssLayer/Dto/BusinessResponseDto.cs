using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BusinessLayer.Dto
{
    public class BusinessResponseDto
    {
        public int BusinessId { get; set; }

        public int UserId { get; set; }

        public int RegionId { get; set; }

        public string BusinessName { get; set; }

        public string Logo { get; set; }

        public string Description { get; set; }

        public string PhoneNumber { get; set; }

        public string Address { get; set; }

        public string Status { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
