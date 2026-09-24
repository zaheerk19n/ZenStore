package com.zenstore.service;

import com.zenstore.common.ApiException;

import com.zenstore.dto.FolderResponse;
import com.zenstore.entity.Folder;
import com.zenstore.repository.DocumentRepository;
import com.zenstore.repository.FolderRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

/**
 * Folders are a personal way for an owner to organize their own documents. They are not shared:
 * a document shared with someone appears in their "shared with me" list, not in their folders.
 * Every method is scoped to the caller. A folder that belongs to someone else is a 404.
 */
@Service
public class FolderService {

    static final int MAX_DEPTH = 20;

    private final FolderRepository folders;
    private final DocumentRepository documents;

    public FolderService(FolderRepository folders, DocumentRepository documents) {
        this.folders = folders;
        this.documents = documents;
    }

    @Transactional
    public FolderResponse create(UUID userId, String name, UUID parentId) {
        if (parentId != null) {
            requireOwned(parentId, userId);
        }
        if (depthOf(parentId) >= MAX_DEPTH) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Folders can be nested at most " + MAX_DEPTH + " levels deep");
        }
        Folder folder = new Folder();
        folder.setOwnerId(userId);
        folder.setParentId(parentId);
        folder.setName(sanitizeName(name));
        return FolderResponse.from(saveUnique(folder));
    }

    /** Children of parentId, or the top-level folders when parentId is null. */
    @Transactional(readOnly = true)
    public List<FolderResponse> list(UUID userId, UUID parentId) {
        List<Folder> result;
        if (parentId == null) {
            result = folders.findByOwnerIdAndParentIdIsNullOrderByNameAsc(userId);
        } else {
            requireOwned(parentId, userId);
            result = folders.findByOwnerIdAndParentIdOrderByNameAsc(userId, parentId);
        }
        return result.stream().map(FolderResponse::from).toList();
    }

    /** The chain from the top-level folder down to this one, for breadcrumbs. */
    @Transactional(readOnly = true)
    public List<FolderResponse> path(UUID userId, UUID folderId) {
        List<FolderResponse> chain = new ArrayList<>();
        Folder current = requireOwned(folderId, userId);
        for (int i = 0; current != null && i <= MAX_DEPTH + 1; i++) {
            chain.add(FolderResponse.from(current));
            current = current.getParentId() == null ? null : folders.findById(current.getParentId()).orElse(null);
        }
        Collections.reverse(chain);
        return chain;
    }

    @Transactional
    public FolderResponse rename(UUID userId, UUID folderId, String name) {
        Folder folder = requireOwned(folderId, userId);
        folder.setName(sanitizeName(name));
        return FolderResponse.from(saveUnique(folder));
    }

    @Transactional
    public FolderResponse move(UUID userId, UUID folderId, UUID newParentId) {
        Folder folder = requireOwned(folderId, userId);
        if (newParentId != null) {
            requireOwned(newParentId, userId);
            rejectCycle(folderId, newParentId);
            if (depthOf(newParentId) >= MAX_DEPTH) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Folders can be nested at most " + MAX_DEPTH + " levels deep");
            }
        }
        folder.setParentId(newParentId);
        return FolderResponse.from(saveUnique(folder));
    }

    /** Only empty folders can be deleted, so a click can never destroy documents. */
    @Transactional
    public void delete(UUID userId, UUID folderId) {
        Folder folder = requireOwned(folderId, userId);
        if (folders.existsByParentId(folderId) || documents.existsByFolderId(folderId)) {
            throw new ApiException(HttpStatus.CONFLICT, "The folder is not empty");
        }
        folders.delete(folder);
    }

    // ---------- helpers ----------

    private Folder requireOwned(UUID folderId, UUID userId) {
        return folders.findByIdAndOwnerId(folderId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Folder not found"));
    }

    /** Number of folders from folderId up to the top, or 0 for the top level itself. */
    private int depthOf(UUID folderId) {
        int depth = 0;
        UUID current = folderId;
        while (current != null && depth <= MAX_DEPTH + 1) {
            Folder f = folders.findById(current).orElse(null);
            if (f == null) {
                break;
            }
            depth++;
            current = f.getParentId();
        }
        return depth;
    }

    /** A folder cannot be moved into itself or into anything below it. */
    private void rejectCycle(UUID folderId, UUID newParentId) {
        UUID current = newParentId;
        for (int i = 0; current != null && i <= MAX_DEPTH + 50; i++) {
            if (current.equals(folderId)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "A folder cannot be moved into itself or its own subfolder");
            }
            Folder f = folders.findById(current).orElse(null);
            current = f == null ? null : f.getParentId();
        }
    }

    private Folder saveUnique(Folder folder) {
        try {
            return folders.saveAndFlush(folder);
        } catch (DataIntegrityViolationException e) {
            throw new ApiException(HttpStatus.CONFLICT, "A folder with that name already exists here");
        }
    }

    static String sanitizeName(String raw) {
        if (raw == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Folder name is required");
        }
        String name = raw.replaceAll("\\p{Cntrl}", "").trim();
        if (name.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Folder name is required");
        }
        if (name.length() > 255) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Folder name must be at most 255 characters");
        }
        if (name.contains("/") || name.contains("\\")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Folder name cannot contain slashes");
        }
        return name;
    }
}
