using ClinicArchive.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ClinicArchive.Infrastructure.Data.Configurations;

public class VisitAttachmentConfiguration : IEntityTypeConfiguration<VisitAttachment>
{
    public void Configure(EntityTypeBuilder<VisitAttachment> builder)
    {
        builder.ToTable("VisitAttachments");

        builder.HasKey(a => a.Id);

        builder.Property(a => a.StoredFileName)
            .IsRequired()
            .HasMaxLength(260);

        builder.Property(a => a.OriginalFileName)
            .IsRequired()
            .HasMaxLength(260);

        builder.Property(a => a.ContentType)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(a => a.StorageKey)
            .IsRequired()
            .HasMaxLength(500);

        builder.Property(a => a.FileSize)
            .IsRequired();

        builder.Property(a => a.UploadedAt)
            .IsRequired();

        builder.HasIndex(a => a.VisitId);
    }
}
