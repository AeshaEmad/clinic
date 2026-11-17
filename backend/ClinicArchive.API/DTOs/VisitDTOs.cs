namespace ClinicArchive.API.DTOs;

public class CreateVisitDto
{
    public DateTime? VisitDate { get; set; }
    public string? Notes { get; set; }
}

public class AttachmentResponseDto
{
    public int Id { get; set; }
    public int VisitId { get; set; }
    public string StoredFileName { get; set; } = string.Empty;
    public string OriginalFileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public string StorageKey { get; set; } = string.Empty;
    public DateTime UploadedAt { get; set; }
    public string ViewUrl { get; set; } = string.Empty;
}

public class VisitResponseDto
{
    public int Id { get; set; }
    public int PatientId { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public string CreatedByUserId { get; set; } = string.Empty;
    public DateTime VisitDate { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
    public int AttachmentCount { get; set; }
    public List<AttachmentResponseDto> Attachments { get; set; } = new();
}
