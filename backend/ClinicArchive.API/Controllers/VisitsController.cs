using ClinicArchive.API.DTOs;
using ClinicArchive.Core.Entities;
using ClinicArchive.Core.Interfaces;
using ClinicArchive.Infrastructure.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ClinicArchive.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class VisitsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IFileStorageService _fileStorageService;
    private readonly ICurrentUserService _currentUserService;
    private readonly ILogger<VisitsController> _logger;

    private readonly string[] _allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
    private const long MaxFileSizeBytes = 25 * 1024 * 1024; // 25 MB

    public VisitsController(
        ApplicationDbContext context,
        IFileStorageService fileStorageService,
        ICurrentUserService currentUserService,
        ILogger<VisitsController> logger)
    {
        _context = context;
        _fileStorageService = fileStorageService;
        _currentUserService = currentUserService;
        _logger = logger;
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetVisitById(int id)
    {
        var visit = await _context.Visits
            .AsNoTracking()
            .Include(v => v.Patient)
            .Include(v => v.Attachments)
            .FirstOrDefaultAsync(v => v.Id == id);

        if (visit == null)
        {
            return NotFound(new { message = $"Consultation visit with ID {id} not found." });
        }

        var response = new VisitResponseDto
        {
            Id = visit.Id,
            PatientId = visit.PatientId,
            PatientName = visit.Patient != null ? visit.Patient.FullName : "Unknown",
            PatientCode = visit.Patient != null ? visit.Patient.PatientCode : "—",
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
        };

        return Ok(response);
    }

    [HttpGet("{id:int}/attachments")]
    public async Task<IActionResult> GetVisitAttachments(int id)
    {
        var visitExists = await _context.Visits.AnyAsync(v => v.Id == id);
        if (!visitExists)
        {
            return NotFound(new { message = $"Visit with ID {id} not found." });
        }

        var attachments = await _context.VisitAttachments
            .AsNoTracking()
            .Where(a => a.VisitId == id)
            .OrderBy(a => a.UploadedAt)
            .Select(a => new AttachmentResponseDto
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
            })
            .ToListAsync();

        return Ok(attachments);
    }

    [HttpPost("{id:int}/attachments")]
    [RequestSizeLimit(100 * 1024 * 1024)] // 100 MB total
    public async Task<IActionResult> AddAttachments(int id, [FromForm] List<IFormFile> files, CancellationToken cancellationToken)
    {
        var visit = await _context.Visits.FindAsync(new object[] { id }, cancellationToken);
        if (visit == null)
        {
            return NotFound(new { message = $"Visit with ID {id} not found." });
        }

        if (files == null || files.Count == 0)
        {
            return BadRequest(new { message = "No prescription images provided." });
        }

        var addedAttachments = new List<AttachmentResponseDto>();

        foreach (var file in files)
        {
            if (file.Length == 0) continue;

            if (file.Length > MaxFileSizeBytes)
            {
                return BadRequest(new { message = $"File {file.FileName} exceeds maximum allowed size of 25MB." });
            }

            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!_allowedExtensions.Contains(ext))
            {
                return BadRequest(new { message = $"File {file.FileName} has an unsupported format. Allowed: .jpg, .jpeg, .png, .webp" });
            }

            using var stream = file.OpenReadStream();
            var storageKey = await _fileStorageService.SaveFileAsync(stream, file.FileName, file.ContentType, cancellationToken);

            var attachment = new VisitAttachment
            {
                VisitId = id,
                OriginalFileName = file.FileName,
                StoredFileName = Path.GetFileName(storageKey),
                ContentType = file.ContentType,
                FileSize = file.Length,
                StorageKey = storageKey,
                UploadedAt = DateTime.UtcNow
            };

            _context.VisitAttachments.Add(attachment);
            await _context.SaveChangesAsync(cancellationToken);

            addedAttachments.Add(new AttachmentResponseDto
            {
                Id = attachment.Id,
                VisitId = attachment.VisitId,
                StoredFileName = attachment.StoredFileName,
                OriginalFileName = attachment.OriginalFileName,
                ContentType = attachment.ContentType,
                FileSize = attachment.FileSize,
                StorageKey = attachment.StorageKey,
                UploadedAt = attachment.UploadedAt,
                ViewUrl = $"/api/attachments/{attachment.Id}"
            });
        }

        return Ok(addedAttachments);
    }
}
