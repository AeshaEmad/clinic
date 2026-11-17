using ClinicArchive.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace ClinicArchive.Infrastructure.Services;

public class LocalPrivateFileStorageService : IFileStorageService
{
    private readonly string _storageBasePath;
    private readonly ILogger<LocalPrivateFileStorageService> _logger;

    public LocalPrivateFileStorageService(IConfiguration configuration, ILogger<LocalPrivateFileStorageService> logger)
    {
        _logger = logger;
        
        // Base path from configuration, or fallback to a private App_Data folder outside wwwroot
        var configuredPath = configuration["FileStorage:BasePath"];
        string rawPath;
        if (string.IsNullOrWhiteSpace(configuredPath))
        {
            rawPath = Path.Combine(AppContext.BaseDirectory, "PrivateStorage", "Prescriptions");
        }
        else
        {
            rawPath = Path.IsPathRooted(configuredPath) 
                ? configuredPath 
                : Path.Combine(AppContext.BaseDirectory, configuredPath);
        }

        // Always fully normalize base path with platform directory separators
        _storageBasePath = Path.GetFullPath(rawPath).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);

        if (!Directory.Exists(_storageBasePath))
        {
            Directory.CreateDirectory(_storageBasePath);
            _logger.LogInformation("Created secure private prescription storage directory at {StoragePath}", _storageBasePath);
        }
    }

    public async Task<string> SaveFileAsync(Stream fileStream, string originalFileName, string contentType, CancellationToken cancellationToken = default)
    {
        var extension = Path.GetExtension(originalFileName).ToLowerInvariant();
        if (string.IsNullOrEmpty(extension))
        {
            extension = contentType switch
            {
                "image/png" => ".png",
                "image/webp" => ".webp",
                _ => ".jpg"
            };
        }

        // Generate unique server-side file name
        var storedFileName = $"{Guid.NewGuid():N}{extension}";
        
        // Organize files by year/month subdirectories to prevent filesystem bottle-necking
        var subDir = DateTime.UtcNow.ToString("yyyyMM");
        var targetDir = Path.Combine(_storageBasePath, subDir);
        if (!Directory.Exists(targetDir))
        {
            Directory.CreateDirectory(targetDir);
        }

        var fullPath = Path.Combine(targetDir, storedFileName);
        var storageKey = $"{subDir}/{storedFileName}";

        using (var outputStream = new FileStream(fullPath, FileMode.Create, FileAccess.Write, FileShare.None, 4096, true))
        {
            await fileStream.CopyToAsync(outputStream, cancellationToken);
        }

        _logger.LogInformation("Saved private prescription file {OriginalName} as {StoredName} at key {StorageKey}", originalFileName, storedFileName, storageKey);
        return storageKey;
    }

    public Task<(Stream stream, string contentType, string fileName)?> GetFileAsync(string storageKey, CancellationToken cancellationToken = default)
    {
        // Sanitize storage key to avoid path traversal
        var normalizedKey = storageKey.Replace('/', Path.DirectorySeparatorChar).Replace('\\', Path.DirectorySeparatorChar).TrimStart(Path.DirectorySeparatorChar);
        var fullPath = Path.GetFullPath(Path.Combine(_storageBasePath, normalizedKey));

        // Security check: ensure path is strictly within base storage path
        if (!fullPath.StartsWith(_storageBasePath, StringComparison.OrdinalIgnoreCase))
        {
            _logger.LogWarning("Potential path traversal attempt detected: {StorageKey}", storageKey);
            return Task.FromResult<(Stream stream, string contentType, string fileName)?>(null);
        }

        if (!File.Exists(fullPath))
        {
            _logger.LogWarning("File not found on disk at {FullPath} for storage key {StorageKey}", fullPath, storageKey);
            return Task.FromResult<(Stream stream, string contentType, string fileName)?>(null);
        }

        var extension = Path.GetExtension(fullPath).ToLowerInvariant();
        var contentType = extension switch
        {
            ".png" => "image/png",
            ".webp" => "image/webp",
            ".gif" => "image/gif",
            _ => "image/jpeg"
        };

        var stream = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.Read, 4096, true);
        return Task.FromResult<(Stream stream, string contentType, string fileName)?>((stream, contentType, Path.GetFileName(fullPath)));
    }

    public Task<bool> DeleteFileAsync(string storageKey, CancellationToken cancellationToken = default)
    {
        var normalizedKey = storageKey.Replace('/', Path.DirectorySeparatorChar).Replace('\\', Path.DirectorySeparatorChar).TrimStart(Path.DirectorySeparatorChar);
        var fullPath = Path.GetFullPath(Path.Combine(_storageBasePath, normalizedKey));

        if (!fullPath.StartsWith(_storageBasePath, StringComparison.OrdinalIgnoreCase))
        {
            _logger.LogWarning("Potential path traversal attempt in delete: {StorageKey}", storageKey);
            return Task.FromResult(false);
        }

        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
            _logger.LogInformation("Deleted private file at {StorageKey}", storageKey);
            return Task.FromResult(true);
        }

        return Task.FromResult(false);
    }

    public Task<bool> FileExistsAsync(string storageKey, CancellationToken cancellationToken = default)
    {
        var normalizedKey = storageKey.Replace('/', Path.DirectorySeparatorChar).Replace('\\', Path.DirectorySeparatorChar).TrimStart(Path.DirectorySeparatorChar);
        var fullPath = Path.GetFullPath(Path.Combine(_storageBasePath, normalizedKey));

        if (!fullPath.StartsWith(_storageBasePath, StringComparison.OrdinalIgnoreCase))
        {
            return Task.FromResult(false);
        }

        return Task.FromResult(File.Exists(fullPath));
    }
}
