package com.zenstore.document;

import com.zenstore.entity.Document;
import com.zenstore.enums.DocumentStatus;
import com.zenstore.repository.DocumentRepository;
import com.zenstore.service.DocumentProcessingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.task.TaskRejectedException;
import org.springframework.stereotype.Component;

/**
 * Processing runs in memory, so a restart can leave documents stuck in PROCESSING.
 * On start up they are re-queued (or released, if AI processing is now switched off).
 * Kept in its own bean so the call to processAsync goes through the @Async proxy.
 */
@Component
public class StuckDocumentRecovery {

    private static final Logger log =
            LoggerFactory.getLogger(StuckDocumentRecovery.class);

    private final DocumentRepository documentRepository;
    private final DocumentProcessingService processing;

    public StuckDocumentRecovery(
            DocumentRepository documentRepository,
            DocumentProcessingService processing
    ) {
        this.documentRepository = documentRepository;
        this.processing = processing;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void recover() {

        if (!processing.isEnabled()) {

            int released =
                    documentRepository.releaseProcessingDocuments(
                            DocumentStatus.PROCESSING,
                            DocumentStatus.READY
                    );

            if (released > 0) {
                log.info(
                        "AI processing is disabled; released {} document(s) stuck in PROCESSING",
                        released
                );
            }

            return;
        }

        var stuck =
                documentRepository.findByStatus(
                        DocumentStatus.PROCESSING
                );

        if (!stuck.isEmpty()) {
            log.info(
                    "Re-queueing {} document(s) left in PROCESSING",
                    stuck.size()
            );
        }

        for (Document doc : stuck) {

            try {
                processing.processAsync(
                        doc.getId()
                );

            } catch (TaskRejectedException e) {

                processing.markFailed(
                        doc.getId(),
                        doc.getCloudinaryPublicId()
                );
            }
        }
    }
}