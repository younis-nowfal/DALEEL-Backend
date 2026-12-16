using BusinessLayer.Dto;
using BusinessLayer.Interfaces;
using DataAccessLayer.Entites;
using DataAccessLayer.Interfaces;

namespace BusinessLayer.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepository;
        private readonly IRoleRepository _roleRepository;
        private readonly IJwtService _jwtService;

        public UserService(
            IUserRepository userRepository,
            IRoleRepository roleRepository,
            IJwtService jwtService)
        {
            _userRepository = userRepository;
            _roleRepository = roleRepository;
            _jwtService = jwtService;
        }

        public async Task<string> Register(RegisterDto dto)
        {
            string username = dto.Username.Trim();
            string email = dto.Email.Trim();

            var existingUsername = await _userRepository.GetByUsername(username);
            if (existingUsername != null)
                throw new InvalidOperationException("اسم المستخدم مستخدم بالفعل.");

            var existingEmail = await _userRepository.GetByEmail(email);
            if (existingEmail != null)
                throw new InvalidOperationException("البريد الإلكتروني مستخدم بالفعل.");

            var role = await _roleRepository.GetByName("User");
            if (role == null)
                throw new Exception("دور المستخدم غير موجود.");

            var user = new User
            {
                RoleId = role.RoleId,
                Username = username,
                Email = email,
                Password = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                AccountType = "PersonalUser",
                Status = "Active",
                CreatedAt = DateTime.Now,
                Profile = new Profile()
            };

            await _userRepository.Add(user);
            await _userRepository.Save();

            return "تم إنشاء الحساب بنجاح.";
        }

        public async Task<LoginResponseDto> Login(LoginDto dto)
        {
            string usernameOrEmail = dto.UsernameOrEmail.Trim();

            User? user;
            if (usernameOrEmail.Contains("@"))
                user = await _userRepository.GetByEmail(usernameOrEmail);
            else
                user = await _userRepository.GetByUsername(usernameOrEmail);

            if (user == null)
                throw new UnauthorizedAccessException("اسم المستخدم أو كلمة المرور غير صحيحة.");

            if (!string.Equals(user.Status, "Active", StringComparison.OrdinalIgnoreCase))
                throw new UnauthorizedAccessException("الحساب غير نشط. يرجى التواصل مع الإدارة.");

            bool isPasswordValid = VerifyPassword(user, dto.Password);
            if (!isPasswordValid)
                throw new UnauthorizedAccessException("اسم المستخدم أو كلمة المرور غير صحيحة.");

            if (!IsBCryptHash(user.Password))
            {
                user.Password = BCrypt.Net.BCrypt.HashPassword(dto.Password);
                _userRepository.Update(user);
                await _userRepository.Save();
            }

            var role = await _roleRepository.GetById(user.RoleId);
            if (role == null)
                throw new Exception("دور المستخدم غير موجود.");

            var (token, expiresAt) = _jwtService.GenerateToken(user, role.RoleName);

            return new LoginResponseDto
            {
                Token = token,
                ExpiresAt = expiresAt,
                User = new UserResponseDto
                {
                    UserId = user.UserId,
                    RoleId = user.RoleId,
                    RoleName = role.RoleName,
                    Username = user.Username,
                    Email = user.Email,
                    AccountType = user.AccountType,
                    Status = user.Status,
                    CreatedAt = user.CreatedAt
                }
            };
        }

        private static bool IsBCryptHash(string password) =>
            password.StartsWith("$2a$", StringComparison.Ordinal) ||
            password.StartsWith("$2b$", StringComparison.Ordinal) ||
            password.StartsWith("$2y$", StringComparison.Ordinal);

        private static bool VerifyPassword(User user, string password)
        {
            if (IsBCryptHash(user.Password))
                return BCrypt.Net.BCrypt.Verify(password, user.Password);

            return string.Equals(user.Password, password, StringComparison.Ordinal);
        }
    }
}
