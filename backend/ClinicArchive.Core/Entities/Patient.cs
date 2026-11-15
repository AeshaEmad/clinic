namespace ClinicArchive.Core.Entities;

public class Patient
{
    public int Id { get; set; }
    public string PatientCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public DateTime? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string CreatedByUserId { get; set; } = string.Empty;
    public bool IsArchived { get; set; } = false;

    // Navigation properties
    public virtual ApplicationUser? CreatedByUser { get; set; }
    public virtual ICollection<Visit> Visits { get; set; } = new List<Visit>();
}
