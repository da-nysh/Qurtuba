import { createClient } from "@supabase/supabase-js";

export function createSupabaseStore() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return {
    async readBooks() {
      const { data, error } = await client
        .from("books")
        .select(`
          id, title, author, isbn, volumes, publisher, researcher,
          category, language, copies, archived, cover, color,
          loans(id, borrower, due_date, position)
        `)
        .order("position", { ascending: true });

      if (error) throw error;

      return (data || []).map((book) => ({
        ...book,
        loans: (book.loans || [])
          .sort((left, right) => left.position - right.position)
          .map(({ id, borrower, due_date: dueDate }) => ({ id, borrower, dueDate })),
      }));
    },

    async replaceBooks(books) {
      const { error } = await client.rpc("replace_library_books", { p_books: books });
      if (error) throw error;
    },
  };
}
