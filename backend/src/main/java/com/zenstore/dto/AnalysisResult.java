package com.zenstore.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

/**
 * Response contract of the Python service's POST /api/v1/analyze.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record AnalysisResult(
        String category,
        List<Keyword> keywords
) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Keyword(
            String keyword,
            double score
    ) {
    }
}