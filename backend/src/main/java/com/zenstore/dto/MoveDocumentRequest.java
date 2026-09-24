package com.zenstore.dto;

import java.util.UUID;

/** folderId null moves the document to the top level. */
public record MoveDocumentRequest(UUID folderId) {
}
