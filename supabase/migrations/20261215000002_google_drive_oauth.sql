-- Token Google disimpan terenkripsi oleh server dan tidak dapat dibaca API publik.
create table public.google_drive_connection (
  id integer primary key default 1 check (id = 1),
  google_email text not null check (char_length(google_email) <= 320),
  refresh_token_encrypted text not null,
  root_folder_id text,
  connected_by uuid not null references auth.users(id) on delete restrict,
  connected_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.google_drive_connection enable row level security;
revoke all on table public.google_drive_connection from anon, authenticated, public;
grant all on table public.google_drive_connection to service_role;

comment on table public.google_drive_connection is 'Kredensial OAuth Google Drive masjid, hanya dapat diakses server melalui service role.';
comment on column public.google_drive_connection.refresh_token_encrypted is 'Token refresh terenkripsi AES-256-GCM oleh server; jangan pernah tampilkan melalui RPC.';
