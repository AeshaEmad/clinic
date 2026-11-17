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
                doctorUser = doctor;
            }
            else
            {
                var errors = string.Join(", ", result.Errors.Select(e => e.Description));
                logger.LogError("Failed to create default doctor account: {Errors}", errors);
            }
        }

        // Seed initial patients if archive is empty
        if (!await context.Patients.AnyAsync() && doctorUser != null)
        {
            logger.LogInformation("Seeding initial clinical patient archive...");

            var patient1 = new Patient
            {
                PatientCode = "PAT-202611-001",
                FullName = "Eleanor Vance",
                PhoneNumber = "+1 (555) 234-8901",
                DateOfBirth = new DateTime(1982, 5, 14),
                Gender = "Female",
                Notes = "Essential Hypertension, Penicillin allergy.",
                CreatedAt = DateTime.UtcNow.AddDays(-12),
                CreatedByUserId = doctorUser.Id,
                IsArchived = false
            };

            var patient2 = new Patient
            {
                PatientCode = "PAT-202611-002",
                FullName = "Michael Sterling",
                PhoneNumber = "+1 (555) 782-4419",
                DateOfBirth = new DateTime(1975, 11, 23),
                Gender = "Male",
                Notes = "Type 2 Diabetes Mellitus under Metformin management.",
                CreatedAt = DateTime.UtcNow.AddDays(-8),
                CreatedByUserId = doctorUser.Id,
                IsArchived = false
            };

            var patient3 = new Patient
            {
                PatientCode = "PAT-202611-003",
                FullName = "Amira Hassan",
                PhoneNumber = "+1 (555) 901-3320",
                DateOfBirth = new DateTime(1994, 2, 8),
                Gender = "Female",
                Notes = "Mild seasonal asthma, non-smoker.",
                CreatedAt = DateTime.UtcNow.AddDays(-3),
                CreatedByUserId = doctorUser.Id,
                IsArchived = false
            };

            context.Patients.AddRange(patient1, patient2, patient3);
            await context.SaveChangesAsync();

            // Seed consultation visits
            var visit1 = new Visit
            {
                PatientId = patient1.Id,
                CreatedByUserId = doctorUser.Id,
                VisitDate = DateTime.UtcNow.AddDays(-5),
                Notes = "Blood pressure stable at 128/82 mmHg. Renewed Lisinopril 10mg daily prescription. Routine labs ordered.",
                CreatedAt = DateTime.UtcNow.AddDays(-5)
            };

            var visit2 = new Visit
            {
                PatientId = patient2.Id,
                CreatedByUserId = doctorUser.Id,
                VisitDate = DateTime.UtcNow.AddDays(-2),
                Notes = "HbA1c 6.8%. Foot examination normal. Adjusted Metformin to 850mg twice daily with meals.",
                CreatedAt = DateTime.UtcNow.AddDays(-2)
            };

            context.Visits.AddRange(visit1, visit2);
            await context.SaveChangesAsync();

            logger.LogInformation("Initial patients and consultation history seeded successfully.");
        }
    }
}
