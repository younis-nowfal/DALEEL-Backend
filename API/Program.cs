using DataAccessLayer.Context;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("ConnectionString")));

builder.Services.AddScoped<DataAccessLayer.Interfaces.IUserRepository, DataAccessLayer.Repositories.UserRepository>();
builder.Services.AddScoped<DataAccessLayer.Interfaces.IRoleRepository, DataAccessLayer.Repositories.RoleRepository>();
builder.Services.AddScoped<DataAccessLayer.Interfaces.IProfileRepository, DataAccessLayer.Repositories.ProfileRepository>();
builder.Services.AddScoped<DataAccessLayer.Interfaces.ICategoryRepository, DataAccessLayer.Repositories.CategoryRepository>();
builder.Services.AddScoped<DataAccessLayer.Interfaces.IAdRepository, DataAccessLayer.Repositories.AdRepository>();
builder.Services.AddScoped<DataAccessLayer.Interfaces.IAdFavoriteRepository, DataAccessLayer.Repositories.AdFavoriteRepository>();
builder.Services.AddScoped<DataAccessLayer.Interfaces.IBusinessRepository, DataAccessLayer.Repositories.BusinessRepository>();
builder.Services.AddScoped<DataAccessLayer.Interfaces.IBusinessCategoryRepository, DataAccessLayer.Repositories.BusinessCategoryRepository>();
builder.Services.AddScoped<DataAccessLayer.Interfaces.IBusinessItemRepository, DataAccessLayer.Repositories.BusinessItemRepository>();
builder.Services.AddScoped<DataAccessLayer.Interfaces.ICityRepository, DataAccessLayer.Repositories.CityRepository>();
builder.Services.AddScoped<DataAccessLayer.Interfaces.IItemImageRepository, DataAccessLayer.Repositories.ItemImageRepository>();
builder.Services.AddScoped<DataAccessLayer.Interfaces.IRegionRepository, DataAccessLayer.Repositories.RegionRepository>();
builder.Services.AddScoped<DataAccessLayer.Interfaces.ITagRepository, DataAccessLayer.Repositories.TagRepository>();

builder.Services.AddScoped<BusinessLayer.Interfaces.IUserService, BusinessLayer.Services.UserService>();
builder.Services.AddScoped<BusinessLayer.Interfaces.IJwtService, BusinessLayer.Services.JwtService>();
builder.Services.AddScoped<BusinessLayer.Interfaces.IProfileService, BusinessLayer.Services.ProfileService>();
builder.Services.AddScoped<BusinessLayer.Interfaces.ICategoryService, BusinessLayer.Services.CategoryService>();
builder.Services.AddScoped<BusinessLayer.Interfaces.IAdService, BusinessLayer.Services.AdService>();
builder.Services.AddScoped<BusinessLayer.Interfaces.IItemImageService, BusinessLayer.Services.ItemImageService>();
builder.Services.AddScoped<BusinessLayer.Interfaces.IAdFavoriteService, BusinessLayer.Services.AdFavoriteService>();
builder.Services.AddScoped<BusinessLayer.Interfaces.IBusinessService, BusinessLayer.Services.BusinessService>();
builder.Services.AddScoped<BusinessLayer.Interfaces.IBusinessCategoryService, BusinessLayer.Services.BusinessCategoryService>();
builder.Services.AddScoped<BusinessLayer.Interfaces.IBusinessItemService, BusinessLayer.Services.BusinessItemService>();
builder.Services.AddScoped<BusinessLayer.Interfaces.IRegionService, BusinessLayer.Services.RegionService>();

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var jwtKey = builder.Configuration["Jwt:Key"] ?? "AdsPlatform_DevOnly_ChangeThisKey_AtLeast32Chars!";
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ClockSkew = TimeSpan.Zero
        };
    });
builder.Services.AddAuthorization();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularClient", policy =>
    {
        policy.WithOrigins("http://localhost:4200", "https://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    try
    {
        if (!db.Roles.Any(r => r.RoleName == "User"))
        {
            db.Roles.Add(new DataAccessLayer.Entites.Role { RoleName = "User" });
            db.SaveChanges();
        }
        if (!db.Roles.Any(r => r.RoleName == "Admin"))
        {
            db.Roles.Add(new DataAccessLayer.Entites.Role { RoleName = "Admin" });
            db.SaveChanges();
        }
    }
    catch
    {

    }
}

app.UseExceptionHandler(errorApp =>
{
    errorApp.Run(async context =>
    {
        var ex = context.Features.Get<Microsoft.AspNetCore.Diagnostics.IExceptionHandlerFeature>()?.Error;
        var (status, message) = ex switch
        {
            UnauthorizedAccessException => (StatusCodes.Status401Unauthorized, ex.Message),
            KeyNotFoundException => (StatusCodes.Status404NotFound, ex.Message),
            ArgumentException => (StatusCodes.Status400BadRequest, ex.Message),
            InvalidOperationException => (StatusCodes.Status409Conflict, ex.Message),
            _ => (StatusCodes.Status500InternalServerError, "حدث خطأ في الخادم.")
        };
        context.Response.StatusCode = status;
        context.Response.ContentType = "application/json";
        await context.Response.WriteAsJsonAsync(new { message });
    });
});

app.UseSwagger();
app.UseSwaggerUI();

app.UseStaticFiles();
app.UseCors("AngularClient");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapFallbackToFile("index.html");

app.Run();
