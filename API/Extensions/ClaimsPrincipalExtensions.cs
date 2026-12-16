using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace ApiLayer.Extensions
{
    public static class ClaimsPrincipalExtensions
    {

        public static int GetUserId(this ClaimsPrincipal principal)
        {
            var value = principal.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? principal.FindFirstValue(JwtRegisteredClaimNames.Sub);

            if (!int.TryParse(value, out var userId) || userId <= 0)
                throw new UnauthorizedAccessException("المستخدم غير مسجل الدخول.");

            return userId;
        }

        public static string GetRole(this ClaimsPrincipal principal)
        {
            return principal.FindFirstValue(ClaimTypes.Role) ?? "";
        }

        public static bool IsAdmin(this ClaimsPrincipal principal)
        {
            return principal.IsInRole("Admin");
        }

        public static BusinessLayer.Common.CurrentUser GetCurrentUser(this ClaimsPrincipal principal)
        {
            return new BusinessLayer.Common.CurrentUser(GetUserId(principal), IsAdmin(principal));
        }
    }
}
