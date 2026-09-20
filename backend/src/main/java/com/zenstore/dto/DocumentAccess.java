package com.zenstore.dto;

import com.zenstore.entity.Document;
import com.zenstore.enums.DocumentRole;

/** A document the caller is allowed to use, together with the role that grants the access. */
public record DocumentAccess(Document document, DocumentRole role) {
}
