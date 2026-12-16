using DataAccessLayer.Context;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace DataAccessLayer.Repositories
{
    public class TagRepository : GenericRepository<Tag>, ITagRepository
    {
        public TagRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<bool> IsTagUsed(int tagId)
        {
            return await context.Set<AdTag>()
                .AnyAsync(a => a.TagId == tagId);
        }

        public async Task<bool> IsTagNameExists(string tagName)
        {
            return await table.AnyAsync(t => t.TagName == tagName);
        }
    }
}
