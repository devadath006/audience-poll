-- ============================================================
-- Audience Poll - Supabase schema
-- Run this whole file once in: Supabase Dashboard > SQL Editor
-- ============================================================

-- 1) Tables -------------------------------------------------------

-- One row that tracks the current round. Reset = round + 1 (old votes are kept as history).
create table if not exists public.poll_state (
  id         int primary key default 1 check (id = 1),
  round      int not null default 1,
  updated_at timestamptz not null default now()
);
insert into public.poll_state (id, round) values (1, 1) on conflict (id) do nothing;

-- One vote per voter per round.
create table if not exists public.votes (
  id         bigint generated always as identity primary key,
  round      int  not null,
  voter_id   uuid not null,
  choice     text not null check (choice in ('A','B','C','D')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (round, voter_id)
);
create index if not exists votes_round_idx on public.votes (round);

-- Admin PIN used for the reset button. CHANGE THE PIN BELOW.
create table if not exists public.poll_admin (
  id  int primary key default 1 check (id = 1),
  pin text not null
);
insert into public.poll_admin (id, pin) values (1, 'change-me-1234') on conflict (id) do nothing;

-- 2) Row Level Security -------------------------------------------
alter table public.poll_state enable row level security;
alter table public.votes      enable row level security;
alter table public.poll_admin enable row level security;   -- no policies = nobody can read the PIN

drop policy if exists "read poll_state" on public.poll_state;
create policy "read poll_state" on public.poll_state for select to anon, authenticated using (true);

drop policy if exists "read votes" on public.votes;
create policy "read votes" on public.votes for select to anon, authenticated using (true);

-- 3) Functions (the only way to write) ---------------------------

create or replace function public.cast_vote(p_voter uuid, p_choice text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_choice not in ('A','B','C','D') then
    raise exception 'Invalid choice';
  end if;
  insert into votes (round, voter_id, choice)
  select round, p_voter, p_choice from poll_state where id = 1
  on conflict (round, voter_id)
  do update set choice = excluded.choice, updated_at = now();
end $$;

create or replace function public.get_results()
returns table (choice text, votes bigint)
language sql stable security definer set search_path = public as $$
  select o.choice, count(v.id)
  from (values ('A'),('B'),('C'),('D')) as o(choice)
  left join votes v
    on v.choice = o.choice and v.round = (select round from poll_state where id = 1)
  group by o.choice
  order by o.choice;
$$;

create or replace function public.reset_poll(p_pin text)
returns int
language plpgsql security definer set search_path = public as $$
declare new_round int;
begin
  if not exists (select 1 from poll_admin where id = 1 and pin = p_pin) then
    raise exception 'Invalid PIN';
  end if;
  update poll_state set round = round + 1, updated_at = now()
  where id = 1 returning round into new_round;
  return new_round;
end $$;

grant execute on function public.cast_vote(uuid, text) to anon, authenticated;
grant execute on function public.get_results()         to anon, authenticated;
grant execute on function public.reset_poll(text)      to anon, authenticated;

-- 4) Realtime ------------------------------------------------------
alter publication supabase_realtime add table public.votes;
alter publication supabase_realtime add table public.poll_state;

-- To change the admin PIN later:
-- update public.poll_admin set pin = 'your-new-pin' where id = 1;
