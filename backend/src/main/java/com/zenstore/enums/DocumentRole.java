package com.zenstore.enums;

/**
 * A user's relationship to one document. Only VIEWER and EDITOR are ever stored as a share;
 * OWNER is derived from documents.owner_id.
 */
public enum DocumentRole {
    VIEWER,
    EDITOR,
    OWNER;

    public boolean allows(DocumentAction action) {
        return switch (action) {
            case VIEW -> true;
            case EDIT -> this == EDITOR || this == OWNER;
            case MANAGE -> this == OWNER;
        };
    }
}
