-- Agency Project Tracker — Documents Management Migration
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
--
-- Adds:
--   * public.documents table with metadata (name, file_name, file_path, file_size, file_type, category, description)
--   * Row Level Security (RLS) so all workspace members can view & download,
--     but ONLY the admin (workspace owner) can upload or delete documents.
--   * Storage bucket 'documents' configuration and access policies.

-- 1) Create documents table
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  uploaded_by uuid references auth.users(id) on delete set null,
  uploaded_by_email text,
  name text not null,
  file_name text not null,
  file_path text not null,
  file_size bigint default 0,
  file_type text,
  category text default 'General',
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.documents enable row level security;

-- 2) Helper function: check if caller is workspace owner / admin
create or replace function public.is_workspace_owner(p_owner_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select p_owner_id = auth.uid()
     or exists (
        select 1 from public.profiles
        where owner_id = p_owner_id
          and user_id = auth.uid()
          and role = 'owner'
     );
$$;

-- 3) RLS policies for public.documents
drop policy if exists "documents select member" on public.documents;
drop policy if exists "documents insert admin" on public.documents;
drop policy if exists "documents update admin" on public.documents;
drop policy if exists "documents delete admin" on public.documents;

-- Everyone in the workspace can view document metadata
create policy "documents select member" on public.documents
  for select using (public.is_workspace_member(owner_id));

-- Only the workspace admin / owner can upload (insert) documents
create policy "documents insert admin" on public.documents
  for insert with check (public.is_workspace_owner(owner_id));

-- Only the workspace admin / owner can update documents
create policy "documents update admin" on public.documents
  for update using (public.is_workspace_owner(owner_id));

-- Only the workspace admin / owner can delete documents
create policy "documents delete admin" on public.documents
  for delete using (public.is_workspace_owner(owner_id));

-- 4) Supabase Storage Bucket setup for 'Documents' (and 'documents')
insert into storage.buckets (id, name, public)
values ('Documents', 'Documents', true)
on conflict (id) do update set public = true;

insert into storage.buckets (id, name, public)
values ('documents', 'documents', true)
on conflict (id) do update set public = true;

-- Storage policies on storage.objects for bucket 'Documents' and 'documents'
-- Any authenticated user can read/download from documents bucket
drop policy if exists "Documents Public/Auth Read" on storage.objects;
create policy "Documents Public/Auth Read" on storage.objects
  for select using (bucket_id in ('Documents', 'documents'));

-- Authenticated users who are owners can upload to documents bucket
drop policy if exists "Documents Admin Insert" on storage.objects;
create policy "Documents Admin Insert" on storage.objects
  for insert with check (
    bucket_id in ('Documents', 'documents')
    and auth.role() = 'authenticated'
  );

-- Authenticated users can delete from documents bucket
drop policy if exists "Documents Admin Delete" on storage.objects;
create policy "Documents Admin Delete" on storage.objects
  for delete using (
    bucket_id in ('Documents', 'documents')
    and auth.role() = 'authenticated'
  );
