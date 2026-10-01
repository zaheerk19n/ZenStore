package com.zenstore.repository;

import com.zenstore.dto.CategoryCount;
import com.zenstore.entity.Document;
import com.zenstore.enums.DocumentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

public interface DocumentRepository extends JpaRepository<Document, UUID> {

    // -------------------------------------------------------------------------
    // BASIC DOCUMENT QUERIES
    // -------------------------------------------------------------------------

    Page<Document> findByOwnerId(
            UUID ownerId,
            Pageable pageable
    );

    Page<Document> findByOwnerIdOrderByUpdatedAtDesc(
            UUID ownerId,
            Pageable pageable
    );

    Page<Document> findByOwnerIdAndNameContainingIgnoreCase(
            UUID ownerId,
            String name,
            Pageable pageable
    );

    List<Document> findByStatus(
            DocumentStatus status
    );

    List<Document> findByOwnerId(UUID ownerId);

    long countByOwnerId(UUID ownerId);

    @Query("""
            select coalesce(sum(d.sizeBytes), 0)
            from Document d
            where d.ownerId = :ownerId
            """)
    long sumSizeBytesByOwnerId(
            @Param("ownerId") UUID ownerId
    );

    @Query("""
            select coalesce(sum(d.sizeBytes), 0)
            from Document d
            """)
    long sumTotalSizeBytes();

    boolean existsByFolderId(UUID folderId);


    // -------------------------------------------------------------------------
    // TRASH
    // -------------------------------------------------------------------------

    /**
     * Lists active documents owned by the user.
     */
    Page<Document> findByOwnerIdAndDeletedFalse(
            UUID ownerId,
            Pageable pageable
    );

    /**
     * Lists trashed documents owned by the user.
     * Most recently deleted documents appear first.
     */
    Page<Document> findByOwnerIdAndDeletedTrueOrderByDeletedAtDesc(
            UUID ownerId,
            Pageable pageable
    );

    /**
     * Counts active documents owned by the user.
     */
    long countByOwnerIdAndDeletedFalse(
            UUID ownerId
    );

    /**
     * Calculates storage used by active documents only.
     */
    @Query("""
            select coalesce(sum(d.sizeBytes), 0)
            from Document d
            where d.ownerId = :ownerId
              and d.deleted = false
            """)
    long sumActiveSizeBytesByOwnerId(
            @Param("ownerId") UUID ownerId
    );


    // -------------------------------------------------------------------------
    // LIST / SEARCH
    // -------------------------------------------------------------------------

    /**
     * One query behind every listing and search.
     *
     * folderMode:
     * 0 = any folder
     * 1 = top level only
     * 2 = the folder given in folderId
     *
     * A folder filter only matches the caller's own documents.
     *
     * Trashed documents are excluded.
     */
    @Query("""
            select d from Document d
            where d.deleted = false
              and (
                    (:includeOwned = true and d.ownerId = :userId)
                    or
                    (:includeShared = true and exists (
                        select 1
                        from DocumentPermission p
                        where p.documentId = d.id
                          and p.userId = :userId
                    ))
              )
              and (
                    :folderMode = 0

                    or (
                        :folderMode = 1
                        and (
                            (d.ownerId = :userId and d.folderId is null)
                            or (
                                :includeShared = true
                                and d.ownerId <> :userId
                            )
                        )
                    )

                    or (
                        :folderMode = 2
                        and d.ownerId = :userId
                        and d.folderId = :folderId
                    )
              )
              and (
                    :filterCategory = false
                    or lower(d.category) = :category
              )
              and (
                    :filterText = false
                    or lower(d.name) like :pattern escape '!'
                    or lower(d.category) like :pattern escape '!'
                    or exists (
                        select 1
                        from DocumentKeyword k
                        where k.documentId = d.id
                          and lower(k.keyword) like :pattern escape '!'
                    )
              )
            """)
    Page<Document> search(
            @Param("userId") UUID userId,
            @Param("includeOwned") boolean includeOwned,
            @Param("includeShared") boolean includeShared,
            @Param("folderMode") int folderMode,
            @Param("folderId") UUID folderId,
            @Param("filterCategory") boolean filterCategory,
            @Param("category") String category,
            @Param("filterText") boolean filterText,
            @Param("pattern") String pattern,
            Pageable pageable
    );


    // -------------------------------------------------------------------------
    // CATEGORY STATISTICS
    // -------------------------------------------------------------------------

    /**
     * Categories across everything the caller can see,
     * excluding trashed documents.
     */
    @Query("""
            select new com.zenstore.dto.CategoryCount(
                d.category,
                count(d)
            )
            from Document d
            where d.deleted = false
              and d.category is not null
              and (
                    d.ownerId = :userId
                    or exists (
                        select 1
                        from DocumentPermission p
                        where p.documentId = d.id
                          and p.userId = :userId
                    )
              )
            group by d.category
            order by count(d) desc
            """)
    List<CategoryCount> categoryCounts(
            @Param("userId") UUID userId
    );


    // -------------------------------------------------------------------------
    // AI PROCESSING
    // -------------------------------------------------------------------------

    /**
     * Updates the AI analysis only if the document still points
     * to the same Cloudinary asset that was analyzed.
     */
    @Modifying
    @Transactional
    @Query("""
            update Document d
            set d.status = :status,
                d.category = :category
            where d.id = :id
              and d.cloudinaryPublicId = :publicId
            """)
    int updateAnalysis(
            @Param("id") UUID id,
            @Param("publicId") String publicId,
            @Param("status") DocumentStatus status,
            @Param("category") String category
    );


    /**
     * Updates status only if the document still points
     * to the analyzed Cloudinary asset.
     */
    @Modifying
    @Transactional
    @Query("""
            update Document d
            set d.status = :status
            where d.id = :id
              and d.cloudinaryPublicId = :publicId
            """)
    int updateStatus(
            @Param("id") UUID id,
            @Param("publicId") String publicId,
            @Param("status") DocumentStatus status
    );


    /**
     * Atomically moves a document into PROCESSING only if
     * it is not already PROCESSING.
     */
    @Modifying
    @Transactional
    @Query("""
            update Document d
            set d.status = :processing
            where d.id = :id
              and d.status <> :processing
            """)
    int markProcessing(
            @Param("id") UUID id,
            @Param("processing") DocumentStatus processing
    );


    /**
     * Releases documents that were left in PROCESSING
     * after an application restart while AI processing
     * is disabled.
     */
    @Modifying
    @Transactional
    @Query("""
            update Document d
            set d.status = :ready
            where d.status = :processing
            """)
    int releaseProcessingDocuments(
            @Param("processing") DocumentStatus processing,
            @Param("ready") DocumentStatus ready
    );
}