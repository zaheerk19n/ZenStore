package com.zenstore.service;

import com.zenstore.ai.DocumentAnalysisWorker;

import com.zenstore.entity.Document;
import com.zenstore.enums.DocumentStatus;
import com.zenstore.repository.DocumentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.task.TaskRejectedException;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.UUID;

/**
 * Entry point for the rest of the backend. Upload never waits for the Python service:
 * a document is saved as PROCESSING, submitted here, and updated to READY or FAILED later.
 */
@Service
public class DocumentAnalysisService {

    private static final Logger log = LoggerFactory.getLogger(DocumentAnalysisService.class);

    /** File types the Python service can extract text from. */
    private static final Set<String> ELIGIBLE = Set.of(
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "text/plain",
            "text/markdown",
            "text/csv");

    private final boolean enabled;
    private final DocumentRepository documents;
    private final DocumentAnalysisWorker worker;
    private final AnalysisResultWriter writer;

    public DocumentAnalysisService(@Value("${app.ai.enabled}") boolean enabled,
                                   DocumentRepository documents,
                                   DocumentAnalysisWorker worker,
                                   AnalysisResultWriter writer) {
        this.enabled = enabled;
        this.documents = documents;
        this.worker = worker;
        this.writer = writer;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public boolean isEligible(String mimeType) {
        return ELIGIBLE.contains(mimeType);
    }

    /**
     * Sets the initial status and category on a document that is about to be saved.
     * Images and archives get a fixed category with no AI call; supported text-based files
     * become PROCESSING when AI is enabled; anything else is simply READY.
     */
    public void prepare(Document doc) {
        String mime = doc.getMimeType();
        if (mime.startsWith("image/")) {
            doc.setStatus(DocumentStatus.READY);
            doc.setCategory("Image");
        } else if ("application/zip".equals(mime)) {
            doc.setStatus(DocumentStatus.READY);
            doc.setCategory("Archive");
        } else if (enabled && isEligible(mime)) {
            doc.setStatus(DocumentStatus.PROCESSING);
            doc.setCategory(null);
        } else {
            doc.setStatus(DocumentStatus.READY);
            doc.setCategory(null);
        }
    }

    public boolean markProcessing(UUID documentId) {
        return writer.markProcessing(documentId);
    }

    /** Queues the document for analysis and returns immediately. Call only after the row is committed. */
    public void submit(Document doc) {
        try {
            worker.run(doc.getId());
        } catch (TaskRejectedException e) {
            log.warn("AI queue is full; marking document {} as FAILED", doc.getId());
            writer.markFailed(doc.getId(), doc.getCloudinaryPublicId());
        }
    }

    /**
     * Documents left PROCESSING by a restart or crash would stay stuck forever, because their
     * in-memory tasks are gone. On start up they are re-queued (or failed, if AI is now disabled).
     */
    @EventListener(ApplicationReadyEvent.class)
    public void recoverInterruptedDocuments() {
        for (Document doc : documents.findByStatus(DocumentStatus.PROCESSING)) {
            if (enabled) {
                submit(doc);
            } else {
                writer.markFailed(doc.getId(), doc.getCloudinaryPublicId());
            }
        }
    }
}
