namespace ClinicArchive.Core.Entities;

public class Visit
{
    public int Id { get; set; }
    public int PatientId { get; set; }
    public string CreatedByUserId { get; set; } = string.Empty;
    public DateTime VisitDate { get; set; } = DateTime.UtcNow;
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public virtual Patient? Patient { get; set; }
    public virtual ApplicationUser? CreatedByUser { get; set; }
    public virtual ICollection<VisitAttachment> Attachments { get; set; } = new List<VisitAttachment>();
}
