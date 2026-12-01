alter table public.profiles
    add column if not exists christmas_reading_mood text
    check (christmas_reading_mood is null or christmas_reading_mood in ('Cozy', 'Curious', 'Magical', 'Festive'));

create or replace function public.enforce_christmas_reading_mood_claim_date()
returns trigger
language plpgsql
as $$
begin
    if old.christmas_reading_mood is null
        and new.christmas_reading_mood is not null
        and (
            extract(month from timezone('Europe/Amsterdam', now())) <> 12
            or extract(day from timezone('Europe/Amsterdam', now())) <> 24
        )
    then
        raise exception 'The Christmas Reading Mood badge can first be claimed on December 24.';
    end if;

    return new;
end;
$$;

drop trigger if exists enforce_christmas_reading_mood_claim_date on public.profiles;
create trigger enforce_christmas_reading_mood_claim_date
    before update of christmas_reading_mood on public.profiles
    for each row
    execute function public.enforce_christmas_reading_mood_claim_date();

create table if not exists public.advent_responses (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    year integer not null,
    day integer not null check (day in (6, 15, 19, 20, 23)),
    response text not null check (length(btrim(response)) between 1 and 500),
    created_at timestamptz not null default now(),
    unique (user_id, year, day)
);

alter table public.advent_responses enable row level security;

drop policy if exists "Club members can read Advent responses" on public.advent_responses;
create policy "Club members can read Advent responses"
    on public.advent_responses for select
    to authenticated
    using (true);

drop policy if exists "Members can create their own Advent responses" on public.advent_responses;
create policy "Members can create their own Advent responses"
    on public.advent_responses for insert
    to authenticated
    with check (auth.uid() = user_id);

drop policy if exists "Members can update their own Advent responses" on public.advent_responses;
create policy "Members can update their own Advent responses"
    on public.advent_responses for update
    to authenticated
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

grant select, insert, update on public.advent_responses to authenticated;

notify pgrst, 'reload schema';
