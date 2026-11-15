using ClinicArchive.Core.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ClinicArchive.Infrastructure.Data;

public static class DbInitializer
{
    public const string DoctorRole = "Doctor";
    public const string DefaultDoctorEmail = "doctor@clinicarchive.com";
    public const string DefaultDoctorPassword = "Doctor123!";

    public static async Task InitializeAsync(IServiceProvider serviceProvider, ILogger logger)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

        // Apply migrations automatically
        logger.LogInformation("Applying database migrations...");
        await context.Database.MigrateAsync();

        // Ensure Doctor Role exists
        if (!await roleManager.RoleExistsAsync(DoctorRole))
        {
            logger.LogInformation("Creating default role: {Role}", DoctorRole);
            await roleManager.CreateAsync(new IdentityRole(DoctorRole));
        }

        // Ensure Default Doctor User exists
        var doctorUser = await userManager.FindByEmailAsync(DefaultDoctorEmail);
        if (doctorUser == null)
        {
            logger.LogInformation("Seeding default doctor account: {Email}", DefaultDoctorEmail);
            var doctor = new ApplicationUser
            {
                UserName = DefaultDoctorEmail,
                Email = DefaultDoctorEmail,
                FullName = "Dr. Alexander Wright",
                Title = "Consultant Physician",
                EmailConfirmed = true,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            var result = await userManager.CreateAsync(doctor, DefaultDoctorPassword);
            if (result.Succeeded)
            {
                await userManager.AddToRoleAsync(doctor, DoctorRole);
                logger.LogInformation("Default doctor account created successfully.");
            }
            else
            {
                var errors = string.Join(", ", result.Errors.Select(e => e.Description));
                logger.LogError("Failed to create default doctor account: {Errors}", errors);
            }
        }
    }
}
