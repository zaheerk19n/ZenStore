package com.zenstore.dto;

import java.util.UUID;

/** parentId null moves the folder to the top level. */
public record MoveFolderRequest(UUID parentId) {
}
