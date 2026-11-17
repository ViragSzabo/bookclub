-- Tie book ownership to the authenticated profile instead of a display name.
-- Run in Supabase Dashboard -> SQL Editor.

alter table public.books
    add column if not exists submitted_by uuid
    references public.profiles(id) on delete set null;

alter table public.books
    alter column submitted_by set default auth.uid();

drop policy if exists "Users can insert books" on public.books;

create policy "Users can insert books"
    on public.books
    for insert
    to authenticated
    with check (submitted_by = (select auth.uid()));

drop policy if exists "Admins and recommenders can delete books" on public.books;

create policy "Admins and recommenders can delete books"
    on public.books
    for delete
    to authenticated
    using (
        (
            status = 'BACKLOG'
            and submitted_by = (select auth.uid())
        )
        or exists (
            select 1
            from public.profiles
            where profiles.id = (select auth.uid())
              and profiles.role = 'ADMIN'
        )
    );

grant insert, delete on table public.books to authenticated;

notify pgrst, 'reload schema';
