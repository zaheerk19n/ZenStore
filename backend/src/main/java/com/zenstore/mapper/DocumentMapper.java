package com.zenstore.mapper;

import com.zenstore.dto.DocumentResponse;
import com.zenstore.entity.Document;
import com.zenstore.entity.DocumentKeyword;
import com.zenstore.enums.DocumentRole;
import com.zenstore.repository.DocumentKeywordRepository;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;

/** Builds API responses, loading keywords in one query for a whole page instead of one per row. */
@Component
public class DocumentMapper {

    private final DocumentKeywordRepository keywordRepository;

    public DocumentMapper(DocumentKeywordRepository keywordRepository) {
        this.keywordRepository = keywordRepository;
    }

    public DocumentResponse toResponse(Document doc, DocumentRole role) {
        List<String> keywords = keywordRepository.findByDocumentIdOrderByScoreDesc(doc.getId()).stream()
                .map(DocumentKeyword::getKeyword)
                .toList();
        return DocumentResponse.from(doc, role, keywords);
    }

    public List<DocumentResponse> toResponses(List<Document> docs, Function<Document, DocumentRole> roleOf) {
        if (docs.isEmpty()) {
            return List.of();
        }
        List<UUID> ids = docs.stream().map(Document::getId).toList();
        Map<UUID, List<String>> keywordsByDoc = new HashMap<>();
        for (DocumentKeyword k : keywordRepository.findByDocumentIdInOrderByScoreDesc(ids)) {
            keywordsByDoc.computeIfAbsent(k.getDocumentId(), x -> new ArrayList<>()).add(k.getKeyword());
        }
        return docs.stream()
                .map(d -> DocumentResponse.from(d, roleOf.apply(d), keywordsByDoc.getOrDefault(d.getId(), List.of())))
                .toList();
    }
}
