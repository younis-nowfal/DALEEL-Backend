using DataAccessLayer.Context;
using Microsoft.EntityFrameworkCore;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccessLayer.Repositories
{
    public class CityRepository : GenericRepository<City>, ICityRepository
    {
        public CityRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<City> GetByName(string cityName)
        {
            return await table.FirstOrDefaultAsync(c => c.CityName == cityName);
        }
    }
}
