create table folders (
    id         uuid primary key,
    owner_id   uuid not null references users (id),
    parent_id  uuid references folders (id),
    name       varchar(255) not null,
    created_at timestamp(6) with time zone not null,
    updated_at timestamp(6) with time zone not null
);
create index idx_folders_owner_parent on folders (owner_id, parent_id);

-- Folder names are unique within a parent, ignoring case. Root folders have a NULL parent, and NULLs
-- never compare equal in a plain unique constraint, so a sentinel UUID stands in for "no parent".
create unique index uq_folders_owner_parent_name
    on folders (owner_id, coalesce(parent_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name));

alter table documents add column folder_id uuid references folders (id);
create index idx_documents_folder on documents (folder_id);
