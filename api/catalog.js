import { createSupabaseStore } from "../server/supabase-store.js";

const supabaseStore = createSupabaseStore();

export default async function handler(request, response) {
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");

  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    response.status(405).json({ error: "Method not allowed." });
    return;
  }

  if (!supabaseStore) {
    response.status(500).json({ error: "Supabase environment variables are not configured." });
    return;
  }

  try {
    const books = await supabaseStore.readBooks();
    response.status(200).json(books
      .filter((book) => !book.archived)
      .map(({ id, title, author, isbn, volumes, publisher, category, language, cover }) => ({
        id, title, author, isbn, volumes, publisher, category, language, cover,
      })));
  } catch (error) {
    console.error("Could not load the public library catalog.", error);
    response.status(500).json({ error: "The library catalog could not be loaded." });
  }
}
