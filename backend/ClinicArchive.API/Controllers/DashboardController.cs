using ClinicArchive.API.DTOs;
using ClinicArchive.Infrastructure.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ClinicArchive.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public DashboardController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var totalPatients = await _context.Patients.CountAsync(p => !p.IsArchived);
        var totalVisits = await _context.Visits.CountAsync();

        var firstDayOfMonth = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1);
        var newPatientsThisMonth = await _context.Patients
            .CountAsync(p => !p.IsArchived && p.CreatedAt >= firstDayOfMonth);

        var sevenDaysAgo = DateTime.UtcNow.AddDays(-7);
        var recentVisitsCount = await _context.Visits
            .CountAsync(v => v.VisitDate >= sevenDaysAgo);

        var recentPatients = await _context.Patients
            .AsNoTracking()
            .Where(p => !p.IsArchived)
            .OrderByDescending(p => p.CreatedAt)
            .Take(5)
            .Select(p => new PatientResponseDto
            {
                Id = p.Id,
                PatientCode = p.PatientCode,
                FullName = p.FullName,
                PhoneNumber = p.PhoneNumber,
                DateOfBirth = p.DateOfBirth,
                Gender = p.Gender,
                CreatedAt = p.CreatedAt,
                IsArchived = p.IsArchived,
                TotalVisits = p.Visits.Count,
                LastVisitDate = p.Visits.OrderByDescending(v => v.VisitDate).Select(v => (DateTime?)v.VisitDate).FirstOrDefault()
            })
            .ToListAsync();

        var recentVisits = await _context.Visits
            .AsNoTracking()
            .OrderByDescending(v => v.VisitDate)
            .Take(5)
            .Include(v => v.Patient)
            .Include(v => v.Attachments)
            .Select(v => new
            {
                Id = v.Id,
                PatientId = v.PatientId,
                PatientName = v.Patient != null ? v.Patient.FullName : "Unknown",
                PatientCode = v.Patient != null ? v.Patient.PatientCode : "—",
                VisitDate = v.VisitDate,
                Notes = v.Notes,
                CreatedAt = v.CreatedAt,
                AttachmentCount = v.Attachments.Count
            })
            .ToListAsync();

        return Ok(new
        {
            totalPatients,
            totalVisits,
            newPatientsThisMonth,
            recentVisitsCount,
            recentPatients,
            recentVisits
        });
    }

    [HttpGet("recent-visits")]
    public async Task<IActionResult> GetRecentVisits([FromQuery] int limit = 10)
    {
        var visits = await _context.Visits
            .AsNoTracking()
            .OrderByDescending(v => v.VisitDate)
            .Take(limit)
            .Include(v => v.Patient)
            .Include(v => v.Attachments)
            .Select(v => new
            {
                Id = v.Id,
                PatientId = v.PatientId,
                PatientName = v.Patient != null ? v.Patient.FullName : "Unknown",
                PatientCode = v.Patient != null ? v.Patient.PatientCode : "—",
                VisitDate = v.VisitDate,
                Notes = v.Notes,
                CreatedAt = v.CreatedAt,
                AttachmentCount = v.Attachments.Count
            })
            .ToListAsync();

        return Ok(visits);
    }
}
