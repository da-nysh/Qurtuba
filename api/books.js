import { createSupabaseStore } from "../server/supabase-store.js";
import { hasValidSession } from "../server/auth.js";

const supabaseStore = createSupabaseStore();

function sendJson(response, statusCode, value) {
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.status(statusCode).json(value);
}

async function readJson(request) {
  return request.body;
}

function requestError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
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
    const loans = book.loans.map((loan) => {
      if (!loan || typeof loan.id !== "string" || !loan.id.trim()) throw requestError("Every loan must have an ID.");
      if (loanIds.has(loan.id)) throw requestError("Loan IDs must be unique per book.");
      loanIds.add(loan.id);
      if (typeof loan.borrower !== "string" || !loan.borrower.trim() ||
          typeof loan.dueDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(loan.dueDate)) {
        throw requestError("Each loan needs a borrower and a valid due date.");
      }
      return { id: loan.id.trim(), borrower: loan.borrower.trim(), dueDate: loan.dueDate };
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

export default async function handler(request, response) {
  if (!supabaseStore) {
    sendJson(response, 500, { error: "Supabase environment variables are not configured." });
    return;
  }

  if (request.method !== "GET" && request.method !== "PUT") {
    response.setHeader("Allow", "GET, PUT");
    sendJson(response, 405, { error: "Method not allowed." });
    return;
  }

  try {
    if (!hasValidSession(request)) {
      sendJson(response, 401, { error: "Authentication required." });
      return;
    }

    if (request.method === "PUT") {
      await supabaseStore.replaceBooks(validateBooks(await readJson(request)));
    }
    sendJson(response, 200, await supabaseStore.readBooks());
  } catch (error) {
    const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
    if (statusCode === 500) console.error("Supabase library request failed.", error);
    sendJson(response, statusCode, {
      error: statusCode === 500 ? "The library database could not complete the request." : error.message,
    });
  }
}
