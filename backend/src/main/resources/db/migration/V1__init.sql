-- Baseline schema for Phases 1-4. Hibernate runs with ddl-auto=validate, so these tables must
-- match the JPA entities exactly.

create table users (
    id            uuid primary key,
    email         varchar(255) not null,
    password_hash varchar(255) not null,
    name          varchar(255) not null,
    role          varchar(20)  not null,
    created_at    timestamp(6) with time zone not null,
    constraint uq_users_email unique (email),
    constraint ck_users_role check (role in ('USER', 'ADMIN'))
);

create table refresh_tokens (
    id         uuid primary key,
    user_id    uuid not null references users (id) on delete cascade,
    token_hash varchar(64) not null,
    expires_at timestamp(6) with time zone not null,
    revoked    boolean not null,
    created_at timestamp(6) with time zone not null,
    constraint uq_refresh_tokens_hash unique (token_hash)
);
create index idx_refresh_tokens_user on refresh_tokens (user_id);

create table documents (
    id                   uuid primary key,
    owner_id             uuid not null references users (id),
    name                 varchar(255) not null,
    mime_type            varchar(100) not null,
    size_bytes           bigint not null,
    cloudinary_public_id varchar(512) not null,
    resource_type        varchar(20) not null,
    category             varchar(100),
    status               varchar(20) not null,
    created_at           timestamp(6) with time zone not null,
    updated_at           timestamp(6) with time zone not null,
    constraint ck_documents_status check (status in ('PROCESSING', 'READY', 'FAILED'))
);
create index idx_documents_owner on documents (owner_id);

create table document_permissions (
    id          uuid primary key,
    document_id uuid not null references documents (id) on delete cascade,
    user_id     uuid not null references users (id) on delete cascade,
    role        varchar(20) not null,
    granted_by  uuid not null references users (id),
    created_at  timestamp(6) with time zone not null,
    constraint uq_permission_doc_user unique (document_id, user_id),
    constraint ck_permission_role check (role in ('VIEWER', 'EDITOR'))
);
create index idx_permission_user on document_permissions (user_id);

create table document_keywords (
    id          uuid primary key,
    document_id uuid not null references documents (id) on delete cascade,
    keyword     varchar(100) not null,
    score       double precision not null
);
create index idx_keyword_document on document_keywords (document_id);
create index idx_keyword_text on document_keywords (keyword);
