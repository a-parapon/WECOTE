-- Studienplaner: Tabellen und Zugriffsregeln. Im Supabase SQL Editor ausführen.

create table if not exists modules (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  short text not null,
  color text not null,
  tint text not null,
  active boolean not null default true,
  primary key (user_id, id)
);

create table if not exists lectures (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  module_id text not null,
  weekday int not null check (weekday between 0 and 4),
  start_time text not null default '',
  end_time text not null default '',
  room text not null default '',
  online boolean not null default false,
  primary key (user_id, id)
);

create table if not exists deadlines (
  id text not null,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  module_id text not null,
  title text not null,
  due date not null,
  weight int check (weight between 0 and 100),
  done boolean not null default false,
  primary key (user_id, id)
);

alter table modules enable row level security;
alter table lectures enable row level security;
alter table deadlines enable row level security;

create policy "own modules" on modules for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own lectures" on lectures for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own deadlines" on deadlines for all using (user_id = auth.uid()) with check (user_id = auth.uid());
