-- Allow admins to delete any book and members to remove their own backlog recommendations.
-- Run in Supabase Dashboard -> SQL Editor.

grant delete on table public.books to authenticated;

drop policy if exists "Admins and recommenders can delete books" on public.books;

create policy "Admins and recommenders can delete books"
    on public.books
    for delete
    to authenticated
    using (
        exists (
            select 1
            from public.profiles
            where profiles.id = (select auth.uid())
              and (
                  profiles.role = 'ADMIN'
                  or (
                      books.status = 'BACKLOG'
                      and profiles.display_name is not null
                      and lower(btrim(books.suggester)) = lower(btrim(profiles.display_name))
                  )
              )
        )
    );

notify pgrst, 'reload schema';
