-- Previous files of a document. The current file always lives on the documents row.
create table document_versions (
    id                   uuid primary key,
    document_id          uuid not null references documents (id) on delete cascade,
    version_no           integer not null,
    cloudinary_public_id varchar(512) not null,
    resource_type        varchar(20) not null,
    size_bytes           bigint not null,
    archived_by          uuid not null references users (id),
    created_at           timestamp(6) with time zone not null,
    constraint uq_version_doc_no unique (document_id, version_no)
);
