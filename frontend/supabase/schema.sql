create table if not exists public.profiles(id uuid primary key references auth.users on delete cascade,full_name text,email text,onboarding_completed boolean default false,created_at timestamptz default now());
create table if not exists public.files(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users on delete cascade not null,original_filename text not null,raw_s3_key text not null,compressed_s3_key text,original_size bigint not null,compressed_size bigint,compression_ratio numeric,storage_saved bigint,status text not null default 'uploading',uploaded_at timestamptz default now(),compressed_at timestamptz);
create table if not exists public.compression_history(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users on delete cascade not null,file_id uuid references public.files on delete set null,processing_time numeric,status text,created_at timestamptz default now());

-- API permissions (fixes 403 "permission denied")
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update on public.profiles to authenticated;
grant select on public.files, public.compression_history to authenticated;
grant all on all tables in schema public to service_role;

alter table public.profiles enable row level security;alter table public.files enable row level security;alter table public.compression_history enable row level security;
drop policy if exists "own profile read" on public.profiles;   create policy "own profile read" on public.profiles for select using(auth.uid()=id);
drop policy if exists "own profile update" on public.profiles; create policy "own profile update" on public.profiles for update using(auth.uid()=id);
drop policy if exists "own profile insert" on public.profiles; create policy "own profile insert" on public.profiles for insert with check(auth.uid()=id);
drop policy if exists "own files read" on public.files;        create policy "own files read" on public.files for select using(auth.uid()=user_id);
drop policy if exists "own history read" on public.compression_history; create policy "own history read" on public.compression_history for select using(auth.uid()=user_id);

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id,email,full_name) values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',split_part(new.email,'@',1))) on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

insert into public.profiles(id,email,full_name) select id,email,coalesce(raw_user_meta_data->>'full_name',split_part(email,'@',1)) from auth.users on conflict (id) do nothing;
