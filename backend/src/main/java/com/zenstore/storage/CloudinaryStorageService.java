package com.zenstore.storage;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.zenstore.common.ApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;

/**
 * All Cloudinary access lives here. Files are stored with type "authenticated", so their URLs are
 * unusable without a signature that only this server can create. Files are never exposed by URL;
 * the backend fetches them and streams them to users who pass the permission check.
 */
@Service
public class CloudinaryStorageService {

    private static final Logger log = LoggerFactory.getLogger(CloudinaryStorageService.class);
    private static final String DELIVERY_TYPE = "authenticated";

    public record StoredAsset(String publicId, String resourceType) {
    }

    /** contentLength is -1 when Cloudinary did not report one. */
    public record OpenedAsset(InputStream stream, long contentLength) {
    }

    private final Cloudinary cloudinary;
    private final boolean configured;
    private final HttpClient http = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

    public CloudinaryStorageService(Cloudinary cloudinary,
                                    @Value("${app.cloudinary.cloud-name}") String cloudName,
                                    @Value("${app.cloudinary.api-key}") String apiKey,
                                    @Value("${app.cloudinary.api-secret}") String apiSecret) {
        this.cloudinary = cloudinary;
        this.configured = !cloudName.isBlank() && !apiKey.isBlank() && !apiSecret.isBlank();
        if (!configured) {
            log.warn("Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and "
                    + "CLOUDINARY_API_SECRET; file operations will fail until then.");
        }
    }

    public StoredAsset upload(byte[] bytes, String publicId, String resourceType) {
        ensureConfigured();
        try {
            Map<?, ?> result = cloudinary.uploader().upload(bytes, ObjectUtils.asMap(
                    "public_id", publicId,
                    "resource_type", resourceType,
                    "type", DELIVERY_TYPE,
                    "overwrite", false));
            String id = (String) result.get("public_id");
            String rt = (String) result.get("resource_type");
            return new StoredAsset(id != null ? id : publicId, rt != null ? rt : resourceType);
        } catch (IOException | RuntimeException e) {
            log.error("Cloudinary upload failed for {}", publicId, e);
            throw new ApiException(HttpStatus.BAD_GATEWAY, "Could not store the file. Please try again.");
        }
    }

    public OpenedAsset open(String publicId, String resourceType) {
    ensureConfigured();

    try {
        String url = cloudinary.url()
                .resourceType(resourceType)
                .type(DELIVERY_TYPE)
                .signed(true)
                .secure(true)
                .generate(publicId);

        HttpRequest request = HttpRequest.newBuilder(URI.create(url))
                .timeout(Duration.ofSeconds(30))
                .GET()
                .build();

        HttpResponse<InputStream> response =
                http.send(
                        request,
                        HttpResponse.BodyHandlers.ofInputStream()
                );

        if (response.statusCode() != 200) {
            String cloudinaryError = response.headers()
                    .firstValue("X-Cld-Error")
                    .orElse("unknown");

            try (InputStream ignored = response.body()) {
                // close failed response
            }

            log.error(
                    "Cloudinary returned HTTP {} for {} ({}) - X-Cld-Error: {}",
                    response.statusCode(),
                    publicId,
                    resourceType,
                    cloudinaryError
            );

            throw new ApiException(
                    HttpStatus.BAD_GATEWAY,
                    "Could not retrieve the file from storage"
            );
        }

        long length = response.headers()
                .firstValueAsLong("Content-Length")
                .orElse(-1);

        return new OpenedAsset(response.body(), length);

    } catch (IOException e) {
        log.error(
                "Cloudinary fetch failed for {} ({})",
                publicId,
                resourceType,
                e
        );

        throw new ApiException(
                HttpStatus.BAD_GATEWAY,
                "Could not retrieve the file from storage"
        );

    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();

        throw new ApiException(
                HttpStatus.BAD_GATEWAY,
                "Could not retrieve the file from storage"
        );
    }
}
    /** Best effort: a failure leaves an orphaned asset, which is logged but never surfaced to the user. */
    public void deleteQuietly(String publicId, String resourceType) {
        if (!configured) {
            return;
        }
        try {
            Map<?, ?> result = cloudinary.uploader().destroy(publicId, ObjectUtils.asMap(
                    "resource_type", resourceType,
                    "type", DELIVERY_TYPE,
                    "invalidate", true));
            Object outcome = result.get("result");
            if (!"ok".equals(outcome) && !"not found".equals(outcome)) {
                log.warn("Unexpected Cloudinary destroy result '{}' for {}", outcome, publicId);
            }
        } catch (IOException | RuntimeException e) {
            log.warn("Could not delete Cloudinary asset {} (orphaned)", publicId, e);
        }
    }

    private void ensureConfigured() {
        if (!configured) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "File storage is not configured");
        }
    }
}
