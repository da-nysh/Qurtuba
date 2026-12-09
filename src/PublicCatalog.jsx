import React, { useEffect, useMemo, useState } from "react";
import { BookOpen, Search, X } from "lucide-react";
import loginLogo from "./assets/qurtuba-logo.png";

function PublicCatalog() {
  const [books, setBooks] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetch("/api/catalog")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "The library catalog could not be loaded.");
        if (!Array.isArray(result)) throw new Error("The library returned an invalid catalog.");
        if (!cancelled) setBooks(result);
      })
      .catch((loadError) => {
        if (!cancelled) {
          console.error("Could not load the public library catalog.", loadError);
          setError(loadError instanceof Error ? loadError.message : "The library catalog could not be loaded.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  const results = useMemo(() => {
    const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];

    return books.filter((book) => {
      const searchableText = [
        book.title,
        book.author,
        book.publisher,
        book.category,
        book.language,
        book.isbn,
      ].join(" ").toLocaleLowerCase();
      return terms.every((term) => searchableText.includes(term));
    });
  }, [books, query]);

  return (
    <main className="public-search-page">
      <header className="public-search-header">
        <a className="public-search-brand" href="/" aria-label="Qurtuba Library home">
          <img src={loginLogo} alt="" />
          <span><strong>Qurtuba</strong><small>Library</small></span>
        </a>
        <span className="public-catalog-label"><BookOpen size={15} /> Public catalogue</span>
      </header>

      <section className="public-search-hero" aria-labelledby="public-search-title">
        <p className="public-search-eyebrow">THE QURTUBA LIBRARY</p>
        <h1 id="public-search-title">A world of knowledge, within reach.</h1>
        <p className="public-search-description">Search the collection by book title, author, or subject.</p>
        <form className="public-search-form" role="search" onSubmit={(event) => event.preventDefault()}>
          <Search className="public-search-icon" size={21} aria-hidden="true" />
          <label className="visually-hidden" htmlFor="public-catalog-search">Search books and authors</label>
          <input
            id="public-catalog-search"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search books, authors, subjects..."
          />
          {query && (
            <button className="public-search-clear" type="button" onClick={() => setQuery("")} aria-label="Clear search">
              <X size={18} />
            </button>
          )}
        </form>
        <p className="public-search-hint">Explore books, authors, publishers, and ISBNs</p>
      </section>

      <section className="public-search-results" aria-live="polite" aria-busy={loading}>
        {loading && <p className="public-search-status">Loading the library collection…</p>}
        {!loading && error && <p className="public-search-status" role="alert">{error}</p>}
        {!loading && !error && query.trim() && (
          <>
            <p className="public-results-count">
              {results.length} {results.length === 1 ? "book" : "books"} found
            </p>
            {results.length ? (
              <div className="public-book-grid">
                {results.map((book) => (
                  <article className="public-book-card" key={book.id}>
                    <div className="public-book-cover">
                      {book.cover ? (
                        <img src={book.cover} alt={`Cover of ${book.title}`} loading="lazy" />
                      ) : (
                        <div className="public-book-cover-placeholder" aria-hidden="true">
                          <BookOpen size={27} />
                        </div>
                      )}
                    </div>
                    <div className="public-book-info">
                      <h2>{book.title}</h2>
                      <p className="public-book-author">{book.author}</p>
                      <div className="public-book-meta">
                        {book.category && <span>{book.category}</span>}
                        {book.language && <span>{book.language}</span>}
                      </div>
                      {book.publisher && <p className="public-book-publisher">{book.publisher}</p>}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="public-search-status">No books found. Try another title or author.</p>
            )}
          </>
        )}
        {!loading && !error && !query.trim() && (
          <p className="public-search-status">Enter a title or author to explore the collection.</p>
        )}
      </section>
      <footer className="public-search-footer">Qurtuba Library · Discover something meaningful.</footer>
    </main>
  );
}

export default PublicCatalog;
