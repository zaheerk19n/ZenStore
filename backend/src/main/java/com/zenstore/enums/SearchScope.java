package com.zenstore.enums;

import com.zenstore.common.ApiException;
import org.springframework.http.HttpStatus;

import java.util.Locale;

public enum SearchScope {
    /** Documents the caller owns plus documents shared with them. */
    ALL,
    OWNED,
    SHARED;

    public static SearchScope parse(String value) {
        if (value == null || value.isBlank()) {
            return ALL;
        }
        try {
            return valueOf(value.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "scope must be ALL, OWNED or SHARED");
        }
    }
}
