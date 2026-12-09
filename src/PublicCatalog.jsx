import React, { useEffect, useMemo, useState } from "react";
import { BookOpen, Languages, Search, X } from "lucide-react";
import loginLogo from "./assets/qurtuba-logo.png";

const catalogText = {
  en: {
    language: "Interface language",
    eyebrow: "THE QURTUBA LIBRARY",
    title: "A world of knowledge, within reach.",
    description: "Search the collection by book title, author, or subject.",
    searchLabel: "Search books and authors",
    placeholder: "Search books, authors, subjects...",
    hint: "Explore books, authors, publishers, and ISBNs",
    loading: "Loading the library collection…",
    loadError: "The library catalog could not be loaded.",
    bookCount: (count) => `${count} ${count === 1 ? "book" : "books"} found`,
    noResults: "No books found. Try another title or author.",
    searchPrompt: "Enter a title or author to explore the collection.",
    clearSearch: "Clear search",
    footer: "Qurtuba Library · Discover something meaningful.",
  },
  ur: {
    language: "انٹرفیس کی زبان",
    eyebrow: "قرطبہ لائبریری",
    title: "علم کی دنیا، آپ کی دسترس میں۔",
    description: "کتاب کے عنوان، مصنف یا موضوع سے ذخیرے میں تلاش کریں۔",
    searchLabel: "کتابیں اور مصنفین تلاش کریں",
    placeholder: "کتابیں، مصنفین، موضوعات تلاش کریں...",
    hint: "کتابیں، مصنفین، ناشرین اور ISBN تلاش کریں",
    loading: "کتابوں کا ذخیرہ لوڈ ہو رہا ہے…",
    loadError: "لائبریری کی فہرست لوڈ نہیں ہو سکی۔",
    bookCount: (count) => `${count} کتابیں ملیں`,
    noResults: "کوئی کتاب نہیں ملی۔ دوسرا عنوان یا مصنف تلاش کریں۔",
    searchPrompt: "ذخیرے میں تلاش کے لیے عنوان یا مصنف درج کریں۔",
    clearSearch: "تلاش صاف کریں",
    footer: "قرطبہ لائبریری · کچھ بامعنی دریافت کریں۔",
  },
  ar: {
    language: "لغة الواجهة",
    eyebrow: "مكتبة قرطبة",
    title: "عالم من المعرفة في متناولك.",
    description: "ابحث في المجموعة بعنوان الكتاب أو المؤلف أو الموضوع.",
    searchLabel: "ابحث عن الكتب والمؤلفين",
    placeholder: "ابحث عن الكتب والمؤلفين والموضوعات...",
    hint: "استكشف الكتب والمؤلفين والناشرين وأرقام ISBN",
    loading: "جارٍ تحميل مجموعة المكتبة…",
    loadError: "تعذّر تحميل فهرس المكتبة.",
    bookCount: (count) => `تم العثور على ${count} كتاب`,
    noResults: "لم يتم العثور على كتب. جرّب عنوانًا أو مؤلفًا آخر.",
    searchPrompt: "أدخل عنوانًا أو اسم مؤلف لاستكشاف المجموعة.",
    clearSearch: "مسح البحث",
    footer: "مكتبة قرطبة · اكتشف شيئًا ذا معنى.",
  },
};

function PublicCatalog() {
  const [books, setBooks] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem("dar-al-ilm-language");
    return Object.prototype.hasOwnProperty.call(catalogText, savedLanguage) ? savedLanguage : "en";
  });
  const text = catalogText[language];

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
    <main className="public-search-page" dir={language === "en" ? "ltr" : "rtl"}>
      <header className="public-search-header">
        <a className="public-search-brand" href="/" aria-label="Qurtuba Library home">
          <img src={loginLogo} alt="" />
          <span><strong>Qurtuba</strong><small>Library</small></span>
        </a>
        <label className="public-language-select">
          <Languages size={15} aria-hidden="true" />
          <select
            aria-label={text.language}
            value={language}
            onChange={(event) => {
              const nextLanguage = event.target.value;
              setLanguage(nextLanguage);
              localStorage.setItem("dar-al-ilm-language", nextLanguage);
            }}
          >
            <option value="en">English</option>
            <option value="ur">اردو</option>
            <option value="ar">العربية</option>
          </select>
        </label>
      </header>

      <section className="public-search-hero" aria-labelledby="public-search-title">
        <p className="public-search-eyebrow">{text.eyebrow}</p>
        <h1 id="public-search-title">{text.title}</h1>
        <p className="public-search-description">{text.description}</p>
        <form className="public-search-form" role="search" onSubmit={(event) => event.preventDefault()}>
          <Search className="public-search-icon" size={21} aria-hidden="true" />
          <label className="visually-hidden" htmlFor="public-catalog-search">{text.searchLabel}</label>
          <input
            id="public-catalog-search"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={text.placeholder}
          />
          {query && (
            <button className="public-search-clear" type="button" onClick={() => setQuery("")} aria-label={text.clearSearch}>
              <X size={18} />
            </button>
          )}
        </form>
        <p className="public-search-hint">{text.hint}</p>
      </section>

      <section className="public-search-results" aria-live="polite" aria-busy={loading}>
        {loading && <p className="public-search-status">{text.loading}</p>}
        {!loading && error && <p className="public-search-status" role="alert">{text.loadError}</p>}
        {!loading && !error && query.trim() && (
          <>
            <p className="public-results-count">
              {text.bookCount(results.length)}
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
              <p className="public-search-status">{text.noResults}</p>
            )}
          </>
        )}
        {!loading && !error && !query.trim() && (
          <p className="public-search-status">{text.searchPrompt}</p>
        )}
      </section>
      <footer className="public-search-footer">{text.footer}</footer>
    </main>
  );
}

export default PublicCatalog;
