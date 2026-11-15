using Microsoft.AspNetCore.Identity;

namespace ClinicArchive.Core.Entities;

public class ApplicationUser : IdentityUser
{
    public string FullName { get; set; } = string.Empty;
    public string? Title { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;

    // Navigation properties
    public virtual ICollection<Patient> CreatedPatients { get; set; } = new List<Patient>();
    public virtual ICollection<Visit> CreatedVisits { get; set; } = new List<Visit>();
}
