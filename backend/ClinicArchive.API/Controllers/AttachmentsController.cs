using ClinicArchive.Core.Interfaces;
using ClinicArchive.Infrastructure.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ClinicArchive.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AttachmentsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IFileStorageService _fileStorageService;
    private readonly ILogger<AttachmentsController> _logger;

    public AttachmentsController(
        ApplicationDbContext context,
        IFileStorageService fileStorageService,
        ILogger<AttachmentsController> logger)
    {
        _context = context;
        _fileStorageService = fileStorageService;
        _logger = logger;
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetAttachment(int id, CancellationToken cancellationToken)
    {
        var attachment = await _context.VisitAttachments
            .AsNoTracking()
            .FirstOrDefaultAsync(a => a.Id == id, cancellationToken);

        if (attachment == null)
        {
            return NotFound(new { message = $"Attachment with ID {id} not found." });
        }

        var fileResult = await _fileStorageService.GetFileAsync(attachment.StorageKey, cancellationToken);
        if (fileResult == null)
        {
            _logger.LogWarning("Attachment {Id} found in database but missing on disk at {StorageKey}", id, attachment.StorageKey);
            return NotFound(new { message = "Attachment file not found in storage." });
        }

        var (stream, contentType, fileName) = fileResult.Value;
        return File(stream, contentType, enableRangeProcessing: true);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteAttachment(int id, CancellationToken cancellationToken)
    {
        var attachment = await _context.VisitAttachments.FindAsync(new object[] { id }, cancellationToken);
        if (attachment == null)
        {
            return NotFound(new { message = $"Attachment with ID {id} not found." });
        }

        // Check if this is the only attachment in the visit
        var visitAttachmentCount = await _context.VisitAttachments
            .CountAsync(a => a.VisitId == attachment.VisitId, cancellationToken);

        if (visitAttachmentCount <= 1)
        {
            return BadRequest(new { message = "Cannot delete the only prescription image for this visit. A consultation must retain at least one prescription photo." });
        }

        _context.VisitAttachments.Remove(attachment);
        await _context.SaveChangesAsync(cancellationToken);

        await _fileStorageService.DeleteFileAsync(attachment.StorageKey, cancellationToken);

        return Ok(new { message = "Attachment removed successfully." });
    }
}
