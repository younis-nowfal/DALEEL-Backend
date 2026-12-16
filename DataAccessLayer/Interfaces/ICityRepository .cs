using DataAccessLayer.Entites;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccessLayer.Interfaces
{
    public interface ICityRepository : IGenericRepository<City>
    {
        Task<City> GetByName(string cityName);
    }
}
