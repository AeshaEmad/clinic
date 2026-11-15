using ClinicArchive.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ClinicArchive.Infrastructure.Data.Configurations;

public class PatientConfiguration : IEntityTypeConfiguration<Patient>
{
    public void Configure(EntityTypeBuilder<Patient> builder)
    {
        builder.ToTable("Patients");

        builder.HasKey(p => p.Id);

        builder.Property(p => p.PatientCode)
            .IsRequired()
            .HasMaxLength(50);

        builder.HasIndex(p => p.PatientCode)
            .IsUnique();

        builder.Property(p => p.FullName)
            .IsRequired()
            .HasMaxLength(200);

        builder.HasIndex(p => p.FullName);

        builder.Property(p => p.PhoneNumber)
            .HasMaxLength(30);

        builder.HasIndex(p => p.PhoneNumber);

        builder.Property(p => p.Gender)
            .HasMaxLength(20);

        builder.Property(p => p.Notes)
            .HasMaxLength(2000);

        builder.Property(p => p.CreatedAt)
            .IsRequired();

        builder.Property(p => p.IsArchived)
            .HasDefaultValue(false);

        builder.HasIndex(p => p.IsArchived);

        builder.Property(p => p.CreatedByUserId)
            .IsRequired()
            .HasMaxLength(450);

        builder.HasOne(p => p.CreatedByUser)
            .WithMany(u => u.CreatedPatients)
            .HasForeignKey(p => p.CreatedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(p => p.Visits)
            .WithOne(v => v.Patient)
            .HasForeignKey(v => v.PatientId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
