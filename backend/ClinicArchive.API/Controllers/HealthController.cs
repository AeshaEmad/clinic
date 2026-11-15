using ClinicArchive.Infrastructure.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ClinicArchive.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    private readonly ApplicationDbContext _dbContext;
    private readonly ILogger<HealthController> _logger;

    public HealthController(ApplicationDbContext dbContext, ILogger<HealthController> logger)
    {
        _dbContext = dbContext;
        _logger = logger;
    }

    [HttpGet]
    public async Task<IActionResult> GetHealth()
    {
        var dbConnected = false;
        string? dbError = null;

        try
        {
            dbConnected = await _dbContext.Database.CanConnectAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Health check failed to connect to database");
            dbError = ex.Message;
        }

        return Ok(new
        {
            status = dbConnected ? "Healthy" : "Degraded",
            timestamp = DateTime.UtcNow,
            version = "1.0.0",
            application = "Clinic Archive API",
            database = new
            {
                connected = dbConnected,
                error = dbError
            }
        });
    }
}
