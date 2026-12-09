create table if not exists public.books (
  id text primary key,
  title text not null,
  author text not null,
  isbn text not null default '',
  volumes text not null default '',
  publisher text not null default '',
  researcher text not null default '',
  category text not null,
  language text not null,
  copies integer not null check (copies > 0),
  archived boolean not null default false,
  cover text,
  color text not null,
  position integer not null
);

create table if not exists public.loans (
  id text not null,
  book_id text not null references public.books(id) on delete cascade,
  borrower text not null,
  due_date text not null,
  position integer not null,
  primary key (book_id, id)
);

alter table public.books enable row level security;
alter table public.loans enable row level security;

create or replace function public.replace_library_books(p_books jsonb)
returns void
language plpgsql
security invoker
as $$
declare
  book jsonb;
  loan jsonb;
  book_position integer := 0;
  loan_position integer;
begin
  delete from public.loans where id is not null;
  delete from public.books where id is not null;

  for book in
    select value
    from jsonb_array_elements(coalesce(p_books, '[]'::jsonb)) as values(value)
  loop
    insert into public.books (
      id, title, author, isbn, volumes, publisher, researcher,
      category, language, copies, archived, cover, color, position
    )
    values (
      book->>'id',
      book->>'title',
      book->>'author',
      coalesce(book->>'isbn', ''),
      coalesce(book->>'volumes', ''),
      coalesce(book->>'publisher', ''),
      coalesce(book->>'researcher', ''),
      book->>'category',
      book->>'language',
      (book->>'copies')::integer,
      coalesce((book->>'archived')::boolean, false),
      nullif(book->>'cover', ''),
      book->>'color',
      book_position
    );

    loan_position := 0;
    for loan in
      select value
      from jsonb_array_elements(coalesce(book->'loans', '[]'::jsonb)) as values(value)
    loop
      insert into public.loans (id, book_id, borrower, due_date, position)
      values (
        loan->>'id',
        book->>'id',
        loan->>'borrower',
        loan->>'dueDate',
        loan_position
      );
      loan_position := loan_position + 1;
    end loop;

    book_position := book_position + 1;
  end loop;
end;
$$;

revoke all on function public.replace_library_books(jsonb) from public, anon, authenticated;
grant execute on function public.replace_library_books(jsonb) to service_role;
