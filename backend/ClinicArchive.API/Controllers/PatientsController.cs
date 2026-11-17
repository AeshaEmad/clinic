using ClinicArchive.API.DTOs;
using ClinicArchive.Core.Entities;
using ClinicArchive.Core.Interfaces;
using ClinicArchive.Infrastructure.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ClinicArchive.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PatientsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IFileStorageService _fileStorageService;
    private readonly ICurrentUserService _currentUserService;
    private readonly ILogger<PatientsController> _logger;

    public PatientsController(
        ApplicationDbContext context,
        IFileStorageService fileStorageService,
        ICurrentUserService currentUserService,
        ILogger<PatientsController> logger)
    {
        _context = context;
        _fileStorageService = fileStorageService;
        _currentUserService = currentUserService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<IActionResult> GetPatients([FromQuery] string? search, [FromQuery] bool includeArchived = false)
    {
        var query = _context.Patients
            .AsNoTracking()
            .Where(p => includeArchived || !p.IsArchived);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(p =>
                p.FullName.ToLower().Contains(term) ||
                (p.PhoneNumber != null && p.PhoneNumber.Contains(term)) ||
                p.PatientCode.ToLower().Contains(term));
        }

        var patients = await query
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => new PatientResponseDto
            {
                Id = p.Id,
                PatientCode = p.PatientCode,
                FullName = p.FullName,
                PhoneNumber = p.PhoneNumber,
                DateOfBirth = p.DateOfBirth,
                Gender = p.Gender,
                Notes = p.Notes,
                CreatedAt = p.CreatedAt,
                CreatedByUserId = p.CreatedByUserId,
                IsArchived = p.IsArchived,
                TotalVisits = p.Visits.Count,
                LastVisitDate = p.Visits.OrderByDescending(v => v.VisitDate).Select(v => (DateTime?)v.VisitDate).FirstOrDefault()
            })
            .ToListAsync();

        return Ok(patients);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetPatientById(int id)
    {
        var patient = await _context.Patients
            .AsNoTracking()
            .Include(p => p.Visits)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (patient == null)
        {
            return NotFound(new { message = $"Patient with ID {id} not found." });
        }

        return Ok(new PatientResponseDto
        {
            Id = patient.Id,
            PatientCode = patient.PatientCode,
            FullName = patient.FullName,
            PhoneNumber = patient.PhoneNumber,
            DateOfBirth = patient.DateOfBirth,
            Gender = patient.Gender,
            Notes = patient.Notes,
            CreatedAt = patient.CreatedAt,
            CreatedByUserId = patient.CreatedByUserId,
            IsArchived = patient.IsArchived,
            TotalVisits = patient.Visits.Count,
            LastVisitDate = patient.Visits.OrderByDescending(v => v.VisitDate).Select(v => (DateTime?)v.VisitDate).FirstOrDefault()
        });
    }

    [HttpPost]
    public async Task<IActionResult> CreatePatient([FromBody] CreatePatientRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Auto-generate unique PatientCode: PAT-yyyyMM-XXXX
        var prefix = $"PAT-{DateTime.UtcNow:yyyyMM}-";
        var lastPatientThisMonth = await _context.Patients
            .Where(p => p.PatientCode.StartsWith(prefix))
            .OrderByDescending(p => p.Id)
            .FirstOrDefaultAsync();

        var nextSequence = 1;
        if (lastPatientThisMonth != null && lastPatientThisMonth.PatientCode.Length >= prefix.Length + 3)
        {
            var seqStr = lastPatientThisMonth.PatientCode.Substring(prefix.Length);
            if (int.TryParse(seqStr, out var parsed))
            {
                nextSequence = parsed + 1;
            }
        }

        var patientCode = $"{prefix}{nextSequence:D3}";

        var userId = _currentUserService.UserId;
        if (string.IsNullOrEmpty(userId))
        {
            var firstDoctor = await _context.Users.FirstOrDefaultAsync();
            userId = firstDoctor?.Id ?? Guid.NewGuid().ToString();
        }

        var patient = new Patient
        {
            PatientCode = patientCode,
            FullName = request.FullName.Trim(),
            PhoneNumber = request.PhoneNumber?.Trim(),
            DateOfBirth = request.DateOfBirth,
            Gender = request.Gender,
            Notes = request.Notes?.Trim(),
            CreatedAt = DateTime.UtcNow,
            CreatedByUserId = userId,
            IsArchived = false
        };

        _context.Patients.Add(patient);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Patient created: {PatientCode} - {FullName}", patient.PatientCode, patient.FullName);

        return CreatedAtAction(nameof(GetPatientById), new { id = patient.Id }, new PatientResponseDto
        {
            Id = patient.Id,
            PatientCode = patient.PatientCode,
            FullName = patient.FullName,
            PhoneNumber = patient.PhoneNumber,
            DateOfBirth = patient.DateOfBirth,
            Gender = patient.Gender,
            Notes = patient.Notes,
            CreatedAt = patient.CreatedAt,
            CreatedByUserId = patient.CreatedByUserId,
            IsArchived = patient.IsArchived,
            TotalVisits = 0,
            LastVisitDate = null
        });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdatePatient(int id, [FromBody] UpdatePatientRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var patient = await _context.Patients.FindAsync(id);
        if (patient == null)
        {
            return NotFound(new { message = $"Patient with ID {id} not found." });
        }

        patient.FullName = request.FullName.Trim();
        patient.PhoneNumber = request.PhoneNumber?.Trim();
        patient.DateOfBirth = request.DateOfBirth;
        patient.Gender = request.Gender;
        patient.Notes = request.Notes?.Trim();

        await _context.SaveChangesAsync();

        return Ok(new PatientResponseDto
        {
            Id = patient.Id,
            PatientCode = patient.PatientCode,
            FullName = patient.FullName,
            PhoneNumber = patient.PhoneNumber,
            DateOfBirth = patient.DateOfBirth,
            Gender = patient.Gender,
            Notes = patient.Notes,
            CreatedAt = patient.CreatedAt,
            CreatedByUserId = patient.CreatedByUserId,
            IsArchived = patient.IsArchived
        });
    }

    [HttpPatch("{id:int}/archive")]
    public async Task<IActionResult> ToggleArchive(int id)
    {
        var patient = await _context.Patients.FindAsync(id);
        if (patient == null)
        {
            return NotFound(new { message = $"Patient with ID {id} not found." });
        }

        patient.IsArchived = !patient.IsArchived;
        await _context.SaveChangesAsync();

        return Ok(new { id = patient.Id, isArchived = patient.IsArchived });
    }

    [HttpGet("{id:int}/visits")]
    public async Task<IActionResult> GetPatientVisits(int id)
    {
        var patientExists = await _context.Patients.AnyAsync(p => p.Id == id);
        if (!patientExists)
        {
            return NotFound(new { message = $"Patient with ID {id} not found." });
        }

        var visits = await _context.Visits
            .AsNoTracking()
            .Where(v => v.PatientId == id)
            .OrderByDescending(v => v.VisitDate)
            .Include(v => v.Attachments)
            .Select(v => new
            {
                Id = v.Id,
                PatientId = v.PatientId,
                VisitDate = v.VisitDate,
                Notes = v.Notes,
                CreatedAt = v.CreatedAt,
                AttachmentCount = v.Attachments.Count,
                Attachments = v.Attachments.Select(a => new
                {
                    Id = a.Id,
                    VisitId = a.VisitId,
                    OriginalFileName = a.OriginalFileName,
                    ContentType = a.ContentType,
                    FileSize = a.FileSize,
                    UploadedAt = a.UploadedAt,
                    ViewUrl = $"/api/attachments/{a.Id}"
                })
            })
            .ToListAsync();

        return Ok(visits);
    }

    [HttpPost("{id:int}/visits")]
    [RequestSizeLimit(100 * 1024 * 1024)] // 100 MB total
    public async Task<IActionResult> CreateVisit(
        int id,
        [FromForm] string? notes,
        [FromForm] DateTime? visitDate,
        [FromForm] List<IFormFile>? files,
        CancellationToken cancellationToken)
    {
        var patient = await _context.Patients.FindAsync(new object[] { id }, cancellationToken);
        if (patient == null)
        {
            return NotFound(new { message = $"Patient with ID {id} not found." });
        }

        if (files == null || files.Count == 0 || files.All(f => f.Length == 0))
        {
            return BadRequest(new { message = "A completed visit must have at least one prescription image." });
        }

        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
        const long maxSizeBytes = 25 * 1024 * 1024;

        foreach (var file in files)
        {
            if (file.Length > maxSizeBytes)
            {
                return BadRequest(new { message = $"File {file.FileName} exceeds 25MB limit." });
            }
            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!allowedExtensions.Contains(ext))
            {
                return BadRequest(new { message = $"File {file.FileName} has an unsupported format. Allowed: .jpg, .jpeg, .png, .webp" });
            }
        }

        var userId = _currentUserService.UserId;
        if (string.IsNullOrEmpty(userId))
        {
            var firstDoctor = await _context.Users.FirstOrDefaultAsync(cancellationToken);
            userId = firstDoctor?.Id ?? Guid.NewGuid().ToString();
        }

        var visit = new Visit
        {
            PatientId = id,
            CreatedByUserId = userId,
            VisitDate = visitDate ?? DateTime.UtcNow,
            Notes = notes?.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        var strategy = _context.Database.CreateExecutionStrategy();
        var savedStorageKeys = new List<string>();

        try
        {
            await strategy.ExecuteAsync(async () =>
            {
                using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);

                _context.Visits.Add(visit);
                await _context.SaveChangesAsync(cancellationToken);

                foreach (var file in files)
                {
                    if (file.Length == 0) continue;
                    using var stream = file.OpenReadStream();
                    var storageKey = await _fileStorageService.SaveFileAsync(stream, file.FileName, file.ContentType, cancellationToken);
                    savedStorageKeys.Add(storageKey);

                    var attachment = new VisitAttachment
                    {
                        VisitId = visit.Id,
                        OriginalFileName = file.FileName,
                        StoredFileName = Path.GetFileName(storageKey),
                        ContentType = file.ContentType,
                        FileSize = file.Length,
                        StorageKey = storageKey,
                        UploadedAt = DateTime.UtcNow
                    };
                    _context.VisitAttachments.Add(attachment);
                }

                await _context.SaveChangesAsync(cancellationToken);
                await transaction.CommitAsync(cancellationToken);
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to create visit with attachments for patient {PatientId}", id);
            foreach (var key in savedStorageKeys)
            {
                await _fileStorageService.DeleteFileAsync(key, CancellationToken.None);
            }
            throw;
        }

        return CreatedAtAction("GetVisitById", "Visits", new { id = visit.Id }, new VisitResponseDto
        {
            Id = visit.Id,
            PatientId = visit.PatientId,
            PatientName = patient.FullName,
            PatientCode = patient.PatientCode,
            CreatedByUserId = visit.CreatedByUserId,
            VisitDate = visit.VisitDate,
            Notes = visit.Notes,
            CreatedAt = visit.CreatedAt,
            AttachmentCount = visit.Attachments.Count,
            Attachments = visit.Attachments.Select(a => new AttachmentResponseDto
            {
                Id = a.Id,
                VisitId = a.VisitId,
                StoredFileName = a.StoredFileName,
                OriginalFileName = a.OriginalFileName,
                ContentType = a.ContentType,
                FileSize = a.FileSize,
                StorageKey = a.StorageKey,
                UploadedAt = a.UploadedAt,
                ViewUrl = $"/api/attachments/{a.Id}"
            }).ToList()
        });
    }
}
