-- Add soft-delete fields for document Trash

alter table documents
    add column deleted boolean not null default false;

alter table documents
    add column deleted_at timestamp(6) with time zone;

alter table documents
    add column deleted_by uuid references users (id);

create index idx_documents_owner_deleted
    on documents (owner_id, deleted);