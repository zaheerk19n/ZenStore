package com.zenstore.document;

import com.zenstore.common.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;

/**
 * The single source of truth for which files are accepted. The MIME type is derived from the
 * extension here, never from the client-supplied Content-Type header. Active content such as
 * HTML and SVG is deliberately not allowed, because files are served from the API's origin.
 */
@Component
public class FileTypePolicy {

    public record FileType(String extension, String mimeType, boolean image) {
    }

    private static final Map<String, FileType> TYPES = new TreeMap<>();

    /** Types the browser may render inline. Everything else is forced to download. */
    private static final Set<String> INLINE_VIEWABLE = Set.of(
            "application/pdf", "image/png", "image/jpeg", "image/gif", "image/webp", "text/plain");

    static {
        add("pdf", "application/pdf", false);
        add("doc", "application/msword", false);
        add("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", false);
        add("xls", "application/vnd.ms-excel", false);
        add("xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", false);
        add("ppt", "application/vnd.ms-powerpoint", false);
        add("pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation", false);
        add("txt", "text/plain", false);
        add("md", "text/markdown", false);
        add("csv", "text/csv", false);
        add("rtf", "application/rtf", false);
        add("zip", "application/zip", false);
        add("png", "image/png", true);
        add("jpg", "image/jpeg", true);
        add("jpeg", "image/jpeg", true);
        add("gif", "image/gif", true);
        add("webp", "image/webp", true);
    }

    private static void add(String ext, String mime, boolean image) {
        TYPES.put(ext, new FileType(ext, mime, image));
    }

    public FileType resolve(String filename) {
        FileType type = TYPES.get(extensionOf(filename));
        if (type == null) {
            throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "Unsupported file type. Allowed: " + String.join(", ", TYPES.keySet()));
        }
        return type;
    }

    public boolean isInlineViewable(String mimeType) {
        return INLINE_VIEWABLE.contains(mimeType);
    }

    static String extensionOf(String filename) {
        int dot = filename.lastIndexOf('.');
        return dot < 0 ? "" : filename.substring(dot + 1).toLowerCase(Locale.ROOT);
    }
}
