package com.zenstore.service;

import com.zenstore.entity.Document;
import com.zenstore.entity.DocumentVersion;
import com.zenstore.repository.DocumentRepository;
import com.zenstore.repository.DocumentVersionRepository;
import com.zenstore.storage.CloudinaryStorageService.StoredAsset;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * The database side of version history. It is its own bean so the @Transactional proxy applies when
 * DocumentService calls it, which keeps "update the document" and "record the old version" atomic.
 * Cloudinary calls stay in DocumentService, outside any transaction.
 */
@Service
public class DocumentVersionService {

    /** expired lists assets that fell out of retention; the caller must delete them from storage. */
    public record ArchiveOutcome(Document document, List<StoredAsset> expired) {
    }

    private final DocumentRepository documents;
    private final DocumentVersionRepository versions;
    private final int maxVersions;

    public DocumentVersionService(DocumentRepository documents,
                                  DocumentVersionRepository versions,
                                  @Value("${app.documents.max-versions}") int maxVersions) {
        this.documents = documents;
        this.versions = versions;
        this.maxVersions = Math.max(1, maxVersions);
    }

    /** Saves the document (already pointing at its new file) and archives the file it replaced. */
    @Transactional
    public ArchiveOutcome archiveAndSave(Document doc, String oldPublicId, String oldResourceType,
                                         long oldSizeBytes, UUID actorId) {
        Document saved = documents.save(doc);
        versions.save(new DocumentVersion(doc.getId(), versions.maxVersionNo(doc.getId()) + 1,
                oldPublicId, oldResourceType, oldSizeBytes, actorId));

        List<DocumentVersion> all = versions.findByDocumentIdOrderByVersionNoDesc(doc.getId());
        List<DocumentVersion> expired = all.size() > maxVersions
                ? new ArrayList<>(all.subList(maxVersions, all.size()))
                : List.of();
        List<StoredAsset> assets = expired.stream()
                .map(v -> new StoredAsset(v.getCloudinaryPublicId(), v.getResourceType()))
                .toList();
        versions.deleteAll(expired);
        return new ArchiveOutcome(saved, assets);
    }

    /**
     * Makes an old version current. The file being replaced is archived as a new version, so a restore
     * never loses anything, and the restored version's row is removed (its file is now the current one).
     */
    @Transactional
    public Document restore(Document doc, DocumentVersion target, UUID actorId) {
        versions.save(new DocumentVersion(doc.getId(), versions.maxVersionNo(doc.getId()) + 1,
                doc.getCloudinaryPublicId(), doc.getResourceType(), doc.getSizeBytes(), actorId));

        doc.setCloudinaryPublicId(target.getCloudinaryPublicId());
        doc.setResourceType(target.getResourceType());
        doc.setSizeBytes(target.getSizeBytes());

        versions.delete(target);
        return documents.save(doc);
    }
}
