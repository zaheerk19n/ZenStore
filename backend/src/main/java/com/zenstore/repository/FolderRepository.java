package com.zenstore.repository;

import com.zenstore.entity.Folder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FolderRepository extends JpaRepository<Folder, UUID> {

    Optional<Folder> findByIdAndOwnerId(UUID id, UUID ownerId);

    List<Folder> findByOwnerIdAndParentIdOrderByNameAsc(UUID ownerId, UUID parentId);

    List<Folder> findByOwnerIdAndParentIdIsNullOrderByNameAsc(UUID ownerId);

    boolean existsByParentId(UUID parentId);
}
