using DataAccessLayer.Entites;

namespace DataAccessLayer.Interfaces
{
    public interface ITagRepository : IGenericRepository<Tag>
    {
        Task<bool> IsTagUsed(int tagId);

        Task<bool> IsTagNameExists(string tagName);
    }
}
