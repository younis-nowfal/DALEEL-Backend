namespace BusinessLayer.Common
{
    public static class Guard
    {
        public static void EnsureOwner(bool isOwner, bool isAdmin, string message)
        {
            if (!isOwner && !isAdmin)
                throw new UnauthorizedAccessException(message);
        }

        public static void EnsureSelf(int targetUserId, CurrentUser actor, string message)
        {
            if (targetUserId != actor.UserId && !actor.IsAdmin)
                throw new UnauthorizedAccessException(message);
        }
    }
}
