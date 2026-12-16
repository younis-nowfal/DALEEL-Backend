# AdsPlatform merge report

## Base project
The solution remains based on `Final Project`. Existing project names, layer folders, controllers, repositories, services, entities, and migrations were retained. No existing source file was intentionally deleted. IDE/build cache folders (`.vs`, `bin`, `obj`) are not included in the delivery archive.

## Integrated functionality
- Added a user repository/service/controller using the existing layered architecture: list users, get user by ID, register, validate login credentials, and delete a user.
- Registration checks email and username independently, reports the matching conflict, uses the existing `Role` table's `User` role, and stores a password hash using ASP.NET Core's `PasswordHasher<User>`. Passwords are not included in response DTOs. Existing legacy plaintext password values are upgraded to hashes after a successful login, to avoid immediately locking out older accounts.
- Added `AccountType` to `User` with the default `PersonalUser`; accepted values in registration are `PersonalUser` and `BusinessUser`.
- Added profile repository/service/controller using the existing `Profile` entity. It validates user existence and prevents more than one profile per user.
- Added category management using the existing self-referencing `Category` entity: list, retrieve, list children, create, update, and delete. It checks parent existence, duplicate names at the same hierarchy level, category cycles, and dependent ads/requests/child categories.
- Added ad repository/service/controller for listing ads, retrieving an ad, listing by category, and creating ads with attributes and optional image uploads.
- Ad creation validates user, active category, region, expiration date, price, image type/size, and attribute JSON before saving. Content-only and image-only ad payloads are mutually exclusive, following the teammate implementation.
- Added `Content` to the existing `Ad` entity/configuration instead of importing the teammate's separate category entity. Existing `Category` already supports parent/child categories through `ParentCategoryId`.
- Business creation now checks that the user exists and maps the duplicate-business condition to a conflict response.
- Business-category deletion now refuses to delete a category that still contains items.
- Added DI registrations for the new interfaces and implementations, and a 401 response mapping for invalid login credentials.
- Removed the hard-coded SQL Server password from `API/appsettings.json`. Configure `ConnectionStrings:ConnectionString` for the local environment before running.

## Database changes to review in a migration
The model now contains two new columns:
- `Users.AccountType` (`nvarchar(30)`, required, default `PersonalUser`).
- `Ads.Content` (`nvarchar(4000)`, nullable).

No migration was generated or applied. Review the migration before applying it to any database.

## Compatibility and testing status
- Project target frameworks remain `net8.0`.
- Existing EF Core package versions were retained.
- ZIP contents were inspected and source changes were checked for basic structural consistency.
- `dotnet build` and integration tests could not be run in this environment because the .NET SDK/CLI is unavailable. Therefore build success is **not verified**.
- SQL Server operations, file upload behavior, and Angular integration require local testing.

## Important limitations discovered
- Despite the `mmn -jwt` archive name, no JWT bearer setup or token generation/validation code was found in its source files. The merged login endpoint validates credentials and returns the user response; it does **not** issue a JWT. Do not treat the API as authenticated until a deliberate JWT implementation is added and configured.
- User and ad operations currently accept IDs from request DTOs, matching the existing project style. Once authentication is added, IDs such as `UserId` should be derived from the authenticated principal rather than trusted from the client.
- User deletion can be rejected by SQL Server when related records use restrictive foreign keys. Prefer deactivation/status changes for accounts with existing activity unless deletion rules are deliberately defined.
- This delivery has not been tested against an actual database or Angular frontend.

## Suggested local steps
1. Open `AdsPlatform.sln` in Visual Studio 2022.
2. Set the API project as startup project and configure the local connection string in user secrets or local settings.
3. Restore NuGet packages.
4. Build the solution and resolve any environment-specific errors.
5. In Package Manager Console, set `DataAccessLayer` as the default project and `API` as the startup project, then generate a migration, for example: `Add-Migration MergeAccountTypeAndAdContent`.
6. Inspect the generated migration. It should add `AccountType` and `Content`; it should not drop existing tables or columns.
7. Apply it to a development database only after reviewing it: `Update-Database`.
8. Ensure the `Roles` table contains a role named `User` (case-insensitive lookup is used) before testing registration.
9. Test registration with duplicate email and duplicate username separately, login with correct/incorrect credentials, profile creation, ad creation with content or images, and invalid user/category/region IDs.
10. Configure the Angular client to use the actual API routes and response DTOs.

## File change inventory

### Modified existing files
- `API/appsettings.json`
- `API/Extensions/DependencyInjection.cs`
- `API/Middleware/GlobalExceptionMiddleware.cs`
- `BusinesssLayer/Services/BusinessCategoryService.cs`
- `BusinesssLayer/Services/BusinessService.cs`
- `DataAccessLayer/Configurations/AdConfiguration.cs`
- `DataAccessLayer/Configurations/UserConfiguration.cs`
- `DataAccessLayer/Entites/Ad.cs`
- `DataAccessLayer/Entites/User.cs`
- `DataAccessLayer/Interfaces/IBusinessCategoryRepository.cs`
- `DataAccessLayer/Repositories/BusinessCategoryRepository.cs`

### Added files
- `API/Controllers/AdsController.cs`
- `API/Controllers/CategoriesController.cs`
- `API/Controllers/ProfilesController.cs`
- `API/Controllers/UsersController.cs`
- `BusinesssLayer/Dto/CategoryCreateDto.cs`
- `BusinesssLayer/Dto/CategoryResponseDto.cs`
- `BusinesssLayer/Dto/CategoryUpdateDto.cs`
- `BusinesssLayer/Dto/AdAttributeCreateDto.cs`
- `BusinesssLayer/Dto/AdCreateDto.cs`
- `BusinesssLayer/Dto/AdResponseDto.cs`
- `BusinesssLayer/Dto/ProfileCreateDto.cs`
- `BusinesssLayer/Dto/ProfileResponseDto.cs`
- `BusinesssLayer/Dto/ProfileUpdateDto.cs`
- `BusinesssLayer/Dto/UserLoginDto.cs`
- `BusinesssLayer/Dto/UserRegisterDto.cs`
- `BusinesssLayer/Dto/UserResponseDto.cs`
- `BusinesssLayer/Interfaces/ICategoryService.cs`
- `BusinesssLayer/Interfaces/IAdService.cs`
- `BusinesssLayer/Interfaces/IProfileService.cs`
- `BusinesssLayer/Interfaces/IUserService.cs`
- `BusinesssLayer/Services/CategoryService.cs`
- `BusinesssLayer/Services/AdService.cs`
- `BusinesssLayer/Services/ProfileService.cs`
- `BusinesssLayer/Services/UserService.cs`
- `DataAccessLayer/Interfaces/ICategoryRepository.cs`
- `DataAccessLayer/Interfaces/IAdRepository.cs`
- `DataAccessLayer/Interfaces/IProfileRepository.cs`
- `DataAccessLayer/Interfaces/IUserRepository.cs`
- `DataAccessLayer/Repositories/CategoryRepository.cs`
- `DataAccessLayer/Repositories/AdRepository.cs`
- `DataAccessLayer/Repositories/ProfileRepository.cs`
- `DataAccessLayer/Repositories/UserRepository.cs`

No existing source file was deleted. The existing `Category` hierarchy was reused instead of importing a second category/subcategory entity from the teammate project.
