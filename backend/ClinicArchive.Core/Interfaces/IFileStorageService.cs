namespace ClinicArchive.Core.Interfaces;

public interface IFileStorageService
{
    Task<string> SaveFileAsync(Stream fileStream, string originalFileName, string contentType, CancellationToken cancellationToken = default);
    Task<(Stream stream, string contentType, string fileName)?> GetFileAsync(string storageKey, CancellationToken cancellationToken = default);
    Task<bool> DeleteFileAsync(string storageKey, CancellationToken cancellationToken = default);
    Task<bool> FileExistsAsync(string storageKey, CancellationToken cancellationToken = default);
}
