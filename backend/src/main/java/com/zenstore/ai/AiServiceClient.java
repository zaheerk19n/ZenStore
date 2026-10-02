package com.zenstore.ai;

import com.zenstore.dto.AnalysisResult;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

import java.net.http.HttpClient;
import java.time.Duration;

/**
 * REST client for the Python categorization/keyword service.
 * The file is sent as multipart bytes so the Python service
 * never needs Cloudinary credentials or URLs.
 */
@Component
public class AiServiceClient {

    private static final Logger log =
            LoggerFactory.getLogger(AiServiceClient.class);

    private final RestClient restClient;
    private final boolean enabled;
    private final int maxAttempts;

    public AiServiceClient(
            @Value("${app.ai.enabled}") boolean enabled,
            @Value("${app.ai.base-url}") String baseUrl,
            @Value("${app.ai.api-key}") String apiKey,
            @Value("${app.ai.read-timeout-seconds}") long readTimeoutSeconds,
            @Value("${app.ai.max-attempts}") int maxAttempts
    ) {

        this.enabled = enabled;
        this.maxAttempts = Math.max(1, maxAttempts);

        HttpClient httpClient =
                HttpClient.newBuilder()
                        .version(HttpClient.Version.HTTP_1_1)
                        .connectTimeout(Duration.ofSeconds(5))
                        .build();

        JdkClientHttpRequestFactory factory =
                new JdkClientHttpRequestFactory(httpClient);

        factory.setReadTimeout(
                Duration.ofSeconds(readTimeoutSeconds)
        );

        this.restClient =
                RestClient.builder()
                        .baseUrl(baseUrl)
                        .requestFactory(factory)
                        .defaultHeader("X-API-Key", apiKey)
                        .build();

        log.info(
                "AI service integration is {}{}",
                enabled ? "ENABLED at " : "DISABLED",
                enabled ? baseUrl : ""
        );
    }

    public boolean isEnabled() {
        return enabled;
    }

    /**
     * Retries connection failures and 5xx responses.
     * 4xx responses fail immediately.
     */
    public AnalysisResult analyze(
            String fileName,
            String mimeType,
            byte[] content
    ) {

        for (int attempt = 1; ; attempt++) {

            try {

                return callOnce(
                        fileName,
                        mimeType,
                        content
                );

            } catch (ResourceAccessException e) {

                log.warn(
                        "AI service connection failed " +
                        "(attempt {}/{}): {}",
                        attempt,
                        maxAttempts,
                        e.getMessage()
                );

                if (attempt >= maxAttempts) {
                    throw e;
                }

                sleep(2000L * attempt);

            } catch (HttpServerErrorException e) {

                log.error(
                        "AI service returned HTTP {} " +
                        "(attempt {}/{}). Response body: {}",
                        e.getStatusCode().value(),
                        attempt,
                        maxAttempts,
                        e.getResponseBodyAsString()
                );

                if (attempt >= maxAttempts) {
                    throw e;
                }

                sleep(2000L * attempt);
            }
        }
    }

    private AnalysisResult callOnce(
            String fileName,
            String mimeType,
            byte[] content
    ) {

        MultiValueMap<String, Object> body =
                new LinkedMultiValueMap<>();

        body.add(
                "file",
                new ByteArrayResource(content) {

                    @Override
                    public String getFilename() {
                        return "upload";
                    }
                }
        );

        body.add("fileName", fileName);
        body.add("mimeType", mimeType);

        AnalysisResult result =
                restClient.post()
                        .uri("/api/v1/analyze")
                        .contentType(
                                MediaType.MULTIPART_FORM_DATA
                        )
                        .body(body)
                        .retrieve()
                        .body(AnalysisResult.class);

        if (result == null) {
            throw new IllegalStateException(
                    "AI service returned an empty response"
            );
        }

        return result;
    }

    private static void sleep(long millis) {

        try {
            Thread.sleep(millis);

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            throw new IllegalStateException(
                    "Interrupted while waiting to retry",
                    e
            );
        }
    }
}