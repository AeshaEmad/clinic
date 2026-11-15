using ClinicArchive.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ClinicArchive.Infrastructure.Data.Configurations;

public class VisitConfiguration : IEntityTypeConfiguration<Visit>
{
    public void Configure(EntityTypeBuilder<Visit> builder)
    {
        builder.ToTable("Visits");

        builder.HasKey(v => v.Id);

        builder.Property(v => v.VisitDate)
            .IsRequired();

        builder.HasIndex(v => v.VisitDate);

        builder.Property(v => v.Notes)
            .HasMaxLength(4000);

        builder.Property(v => v.CreatedAt)
            .IsRequired();

        builder.Property(v => v.CreatedByUserId)
            .IsRequired()
            .HasMaxLength(450);

        builder.HasOne(v => v.CreatedByUser)
            .WithMany(u => u.CreatedVisits)
            .HasForeignKey(v => v.CreatedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(v => v.Patient)
            .WithMany(p => p.Visits)
            .HasForeignKey(v => v.PatientId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(v => v.Attachments)
            .WithOne(a => a.Visit)
            .HasForeignKey(a => a.VisitId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
