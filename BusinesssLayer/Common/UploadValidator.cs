using Microsoft.AspNetCore.Http;

namespace BusinessLayer.Common
{

    public static class UploadValidator
    {
        public const long MaxImageBytes = 5 * 1024 * 1024;
        public const long MaxAttachmentBytes = 10 * 1024 * 1024;

        public static readonly string[] ImageExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };

        public static readonly string[] AttachmentExtensions = new[]
        {
            ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
            ".txt", ".csv", ".rtf", ".zip", ".rar", ".7z",
            ".jpg", ".jpeg", ".png", ".gif", ".webp"
        };

        public static string EnsureImage(IFormFile? file, string fieldLabel = "الصورة", bool required = true)
        {
            if (file == null || file.Length == 0)
            {
                if (!required) return string.Empty;
                throw new ArgumentException($"يرجى إرفاق {fieldLabel}.");
            }

            string extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!ImageExtensions.Contains(extension))
                throw new ArgumentException("نوع الصورة غير مسموح. الأنواع المسموحة: jpg, jpeg, png, webp.");

            if (file.Length > MaxImageBytes)
                throw new ArgumentException("حجم الصورة أكبر من 5 ميجابايت.");

            return extension;
        }

        public static string EnsureAttachment(IFormFile? file, string fieldLabel = "المرفق", bool required = true)
        {
            if (file == null || file.Length == 0)
            {
                if (!required) return string.Empty;
                throw new ArgumentException($"يرجى إرفاق {fieldLabel}.");
            }

            string extension = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!AttachmentExtensions.Contains(extension))
                throw new ArgumentException("نوع الملف غير مسموح.");

            if (file.Length > MaxAttachmentBytes)
                throw new ArgumentException("حجم الملف أكبر من 10 ميجابايت.");

            return extension;
        }

        public static string GetContentType(string extension)
        {
            extension = (extension ?? "").ToLowerInvariant();
            return extension switch
            {
                ".jpg" or ".jpeg" => "image/jpeg",
                ".png" => "image/png",
                ".gif" => "image/gif",
                ".webp" => "image/webp",
                ".pdf" => "application/pdf",
                ".txt" or ".csv" or ".rtf" => "text/plain",
                ".zip" => "application/zip",
                ".rar" => "application/vnd.rar",
                ".7z" => "application/x-7z-compressed",
                ".doc" or ".docx" => "application/msword",
                ".xls" or ".xlsx" => "application/vnd.ms-excel",
                ".ppt" or ".pptx" => "application/vnd.ms-powerpoint",
                _ => "application/octet-stream"
            };
        }
    }
}
