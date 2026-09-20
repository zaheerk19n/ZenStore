package com.zenstore.dto;

import com.zenstore.dto.DocumentResponse;

import java.time.Instant;

/** An entry in "Shared with me". document.myRole is the caller's role (VIEWER or EDITOR). */
public record SharedDocumentResponse(DocumentResponse document, String ownerName, String ownerEmail, Instant sharedAt) {
}
