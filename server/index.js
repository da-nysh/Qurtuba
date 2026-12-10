import { createServer } from "node:http";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createSupabaseStore } from "./supabase-store.js";
import { clearSessionCookie, createSessionCookie, getSession, hasValidSession, verifySiteCredentials } from "./auth.js";

const supabaseStore = createSupabaseStore();
let database = null;
let booksQuery = null;
let loansQuery = null;
let databasePath = null;

if (!supabaseStore) {
  databasePath = resolve(process.env.LIBRARY_DB_PATH || "data/library.sqlite");
  mkdirSync(dirname(databasePath), { recursive: true });

  database = new DatabaseSync(databasePath);
  database.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS books (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      isbn TEXT NOT NULL DEFAULT '',
      volumes TEXT NOT NULL DEFAULT '',
      publisher TEXT NOT NULL DEFAULT '',
      researcher TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      language TEXT NOT NULL,
      copies INTEGER NOT NULL CHECK (copies > 0),
      archived INTEGER NOT NULL DEFAULT 0,
      cover TEXT,
      color TEXT NOT NULL,
      position INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS loans (
      id TEXT NOT NULL,
      book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
      borrower TEXT NOT NULL,
      due_date TEXT NOT NULL,
      position INTEGER NOT NULL,
      PRIMARY KEY (book_id, id)
    );
  `);

  const bookColumns = new Set(database.prepare("PRAGMA table_info(books)").all().map((column) => column.name));
  for (const column of ["volumes", "publisher", "researcher"]) {
    if (!bookColumns.has(column)) {
      database.exec(`ALTER TABLE books ADD COLUMN ${column} TEXT NOT NULL DEFAULT ''`);
    }
  }

  booksQuery = database.prepare(`
    SELECT id, title, author, isbn, volumes, publisher, researcher, category, language, copies, archived, cover, color
    FROM books
    ORDER BY position
  `);
  loansQuery = database.prepare(`
    SELECT id, book_id AS bookId, borrower, due_date AS dueDate
    FROM loans
    ORDER BY position
  `);
}

async function readBooks() {
  if (supabaseStore) return supabaseStore.readBooks();

  const loansByBook = new Map();
  for (const loan of loansQuery.all()) {
    const loans = loansByBook.get(loan.bookId) || [];
    loans.push({ id: loan.id, borrower: loan.borrower, dueDate: loan.dueDate });
    loansByBook.set(loan.bookId, loans);
  }

  return booksQuery.all().map((book) => ({
    ...book,
    archived: Boolean(book.archived),
    loans: loansByBook.get(book.id) || [],
  }));
}

function requestError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 15 * 1024 * 1024) throw requestError("Request body is too large.", 413);
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw requestError("Request body must contain valid JSON.");
  }
}

function validateBooks(value) {
  if (!Array.isArray(value)) throw requestError("Books must be sent as an array.");
  const ids = new Set();
  return value.map((book, position) => {
    if (!book || typeof book !== "object" || typeof book.id !== "string" || !book.id.trim()) {
      throw requestError("Every book must have an ID.");
    }
    if (ids.has(book.id)) throw requestError("Book IDs must be unique.");
    ids.add(book.id);

    for (const field of ["title", "author", "category", "language", "color"]) {
      if (typeof book[field] !== "string" || !book[field].trim()) {
        throw requestError(`Book ${field} is required.`);
      }
    }
    if (!Number.isSafeInteger(book.copies) || book.copies < 1) {
      throw requestError("Book copies must be a positive whole number.");
    }
    if (!Array.isArray(book.loans)) throw requestError("Book loans must be an array.");

    const loanIds = new Set();
    const loans = book.loans.map((loan, loanPosition) => {
      if (!loan || typeof loan.id !== "string" || !loan.id.trim()) throw requestError("Every loan must have an ID.");
      if (loanIds.has(loan.id)) throw requestError("Loan IDs must be unique per book.");
      loanIds.add(loan.id);
      if (typeof loan.borrower !== "string" || !loan.borrower.trim() ||
          typeof loan.dueDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(loan.dueDate)) {
        throw requestError("Each loan needs a borrower and a valid due date.");
      }
      return { id: loan.id, borrower: loan.borrower.trim(), dueDate: loan.dueDate, position: loanPosition };
    });

    return {
      id: book.id.trim(),
      title: book.title.trim(),
      author: book.author.trim(),
      isbn: typeof book.isbn === "string" ? book.isbn.trim() : "",
      volumes: typeof book.volumes === "string" ? book.volumes.trim() : "",
      publisher: typeof book.publisher === "string" ? book.publisher.trim() : "",
      researcher: typeof book.researcher === "string" ? book.researcher.trim() : "",
      category: book.category.trim(),
      language: book.language.trim(),
      copies: book.copies,
      archived: book.archived === true,
      cover: typeof book.cover === "string" ? book.cover : null,
      color: book.color.trim(),
      position,
      loans,
    };
  });
}

async function replaceBooks(books) {
  if (supabaseStore) {
    await supabaseStore.replaceBooks(books);
    return;
  }

  const insertBook = database.prepare(`
    INSERT INTO books (id, title, author, isbn, volumes, publisher, researcher, category, language, copies, archived, cover, color, position)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertLoan = database.prepare(`
    INSERT INTO loans (id, book_id, borrower, due_date, position)
    VALUES (?, ?, ?, ?, ?)
  `);

  database.exec("BEGIN IMMEDIATE");
  try {
    database.exec("DELETE FROM books");
    for (const book of books) {
      insertBook.run(
        book.id, book.title, book.author, book.isbn, book.volumes, book.publisher, book.researcher,
        book.category, book.language, book.copies, Number(book.archived), book.cover, book.color, book.position,
      );
      for (const loan of book.loans) {
        insertLoan.run(loan.id, book.id, loan.borrower, loan.dueDate, loan.position);
      }
    }
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

function sendJson(response, statusCode, value) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(value));
}

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  if (pathname === "/api/auth/login") {
    if (request.method !== "POST") {
      response.setHeader("Allow", "POST");
      sendJson(response, 405, { error: "Method not allowed." });
      return;
    }
    try {
      const body = await readJson(request);
      const username = String(body?.username || "").trim();
      if (!verifySiteCredentials(username, body?.password)) {
        sendJson(response, 401, { error: "Incorrect username or password." });
        return;
      }
      response.setHeader("Set-Cookie", createSessionCookie(username));
      sendJson(response, 200, { authenticated: true, username });
    } catch (error) {
      console.error("Site login is not configured.", error);
      sendJson(response, 500, { error: "Site authentication is not configured correctly." });
    }
    return;
  }
  if (pathname === "/api/auth/session") {
    if (request.method !== "GET") {
      response.setHeader("Allow", "GET");
      sendJson(response, 405, { error: "Method not allowed." });
      return;
    }
    try {
      const session = getSession(request);
      sendJson(response, 200, {
        authenticated: Boolean(session),
        username: session?.username || "",
      });
    } catch (error) {
      console.error("Site authentication is not configured.", error);
      sendJson(response, 500, { error: "Site authentication is not configured correctly." });
    }
    return;
  }
  if (pathname === "/api/auth/logout") {
    if (request.method !== "POST") {
      response.setHeader("Allow", "POST");
      sendJson(response, 405, { error: "Method not allowed." });
      return;
    }
    response.setHeader("Set-Cookie", clearSessionCookie());
    sendJson(response, 200, { authenticated: false });
    return;
  }
  if (pathname === "/api/catalog") {
    if (request.method !== "GET") {
      response.setHeader("Allow", "GET");
      sendJson(response, 405, { error: "Method not allowed." });
      return;
    }
    try {
      const books = await readBooks();
      sendJson(response, 200, books
        .filter((book) => !book.archived)
        .map(({ id, title, author, isbn, volumes, publisher, category, language, cover }) => ({
          id, title, author, isbn, volumes, publisher, category, language, cover,
        })));
    } catch (error) {
      console.error("Could not load the public library catalog.", error);
      sendJson(response, 500, { error: "The library catalog could not be loaded." });
    }
    return;
  }
  if (pathname !== "/api/books") {
    sendJson(response, 404, { error: "Not found." });
    return;
  }

  try {
    if (!hasValidSession(request)) {
      sendJson(response, 401, { error: "Authentication required." });
      return;
    }
    if (request.method === "GET") {
      sendJson(response, 200, await readBooks());
      return;
    }
    if (request.method === "PUT") {
      await replaceBooks(validateBooks(await readJson(request)));
      sendJson(response, 200, await readBooks());
      return;
    }
    sendJson(response, 405, { error: "Method not allowed." });
  } catch (error) {
    const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
    if (statusCode === 500) console.error("Library database request failed.", error);
    sendJson(response, statusCode, {
      error: statusCode === 500 ? "The library database could not complete the request." : error.message,
    });
  }
});

const port = Number(process.env.API_PORT || 3001);
server.listen(port, "127.0.0.1", () => {
  console.log(`Library database API listening on http://127.0.0.1:${port}`);
  if (supabaseStore) {
    console.log("Supabase database configured.");
  } else {
    console.log(`SQLite database: ${databasePath}`);
  }
});

function shutdown() {
  server.close(() => {
    if (database) database.close();
    process.exit(0);
  });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
