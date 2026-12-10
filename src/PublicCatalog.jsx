import React, { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Check, ChevronDown, Languages, Search, X } from "lucide-react";
import loginLogo from "./assets/qurtuba-logo.png";

const languageOptions = [
  { value: "en", label: "English" },
  { value: "ur", label: "اردو" },
  { value: "ar", label: "العربية" },
];

const catalogText = {
  en: {
    language: "Interface language",
    eyebrow: "THE QURTUBA LIBRARY",
    description: "Search the collection by book title, author, or subject.",
    searchLabel: "Search books and authors",
    placeholder: "Search books, authors, subjects...",
    recentlyAdded: "Recently added",
    seeAllBooks: "See all books",
    backToRecent: "Back to recently added",
    loading: "Loading the library collection…",
    loadError: "The library catalog could not be loaded.",
    bookCount: (count) => `${count} ${count === 1 ? "book" : "books"} found`,
    noResults: "No books found. Try another title or author.",
    clearSearch: "Clear search",
    footer: "Qurtuba Library · Discover something meaningful.",
  },
  ur: {
    language: "انٹرفیس کی زبان",
    eyebrow: "قرطبہ لائبریری",
    description: "کتاب کے عنوان، مصنف یا موضوع سے ذخیرے میں تلاش کریں۔",
    searchLabel: "کتابیں اور مصنفین تلاش کریں",
    placeholder: "کتابیں، مصنفین، موضوعات تلاش کریں...",
    recentlyAdded: "حال ہی میں شامل کردہ",
    seeAllBooks: "تمام کتابیں دیکھیں",
    backToRecent: "حالیہ شامل کردہ کتابوں پر واپس جائیں",
    loading: "کتابوں کا ذخیرہ لوڈ ہو رہا ہے…",
    loadError: "لائبریری کی فہرست لوڈ نہیں ہو سکی۔",
    bookCount: (count) => `${count} کتابیں ملیں`,
    noResults: "کوئی کتاب نہیں ملی۔ دوسرا عنوان یا مصنف تلاش کریں۔",
    clearSearch: "تلاش صاف کریں",
    footer: "قرطبہ لائبریری · کچھ بامعنی دریافت کریں۔",
  },
  ar: {
    language: "لغة الواجهة",
    eyebrow: "مكتبة قرطبة",
    description: "ابحث في المجموعة بعنوان الكتاب أو المؤلف أو الموضوع.",
    searchLabel: "ابحث عن الكتب والمؤلفين",
    placeholder: "ابحث عن الكتب والمؤلفين والموضوعات...",
    recentlyAdded: "أُضيفت حديثًا",
    seeAllBooks: "عرض جميع الكتب",
    backToRecent: "العودة إلى الكتب المضافة حديثًا",
    loading: "جارٍ تحميل مجموعة المكتبة…",
    loadError: "تعذّر تحميل فهرس المكتبة.",
    bookCount: (count) => `تم العثور على ${count} كتاب`,
    noResults: "لم يتم العثور على كتب. جرّب عنوانًا أو مؤلفًا آخر.",
    clearSearch: "مسح البحث",
    footer: "مكتبة قرطبة · اكتشف شيئًا ذا معنى.",
  },
};

function PublicCatalog() {
  const [books, setBooks] = useState([]);
  const [query, setQuery] = useState("");
  const [showAllBooks, setShowAllBooks] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem("dar-al-ilm-language");
    return Object.prototype.hasOwnProperty.call(catalogText, savedLanguage) ? savedLanguage : "en";
  });
  const languageSelectorRef = useRef(null);
  const languageTriggerRef = useRef(null);
  const text = catalogText[language];
  const selectedLanguage = languageOptions.find((option) => option.value === language);

  useEffect(() => {
    if (!languageMenuOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!languageSelectorRef.current?.contains(event.target)) setLanguageMenuOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setLanguageMenuOpen(false);
        languageTriggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    languageSelectorRef.current?.querySelector('[aria-checked="true"]')?.focus();

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [languageMenuOpen]);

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
  const recentBooks = useMemo(() => books.slice(0, 4), [books]);
  const displayedBooks = query.trim() ? results : books;
  const searchForm = (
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
  );

  const handleLanguageMenuKeyDown = (event) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;

    const options = Array.from(event.currentTarget.querySelectorAll('[role="menuitemradio"]'));
    const currentIndex = options.indexOf(document.activeElement);
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? options.length - 1
        : (currentIndex + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;

    event.preventDefault();
    options[nextIndex]?.focus();
  };

  return (
    <main className="public-search-page" dir={language === "en" ? "ltr" : "rtl"}>
      <header className={`public-search-header${showAllBooks ? " is-browsing" : ""}`}>
        <a className="public-search-brand" href="/" aria-label="Qurtuba Library home">
          <img src={loginLogo} alt="" />
          <span><strong>Qurtuba</strong><small>Library</small></span>
        </a>
        {showAllBooks && searchForm}
        <div className={`public-language-select${languageMenuOpen ? " is-open" : ""}`} ref={languageSelectorRef}>
          <Languages size={15} aria-hidden="true" />
          <button
            ref={languageTriggerRef}
            className="public-language-trigger"
            type="button"
            aria-label={`${text.language}: ${selectedLanguage.label}`}
            aria-expanded={languageMenuOpen}
            aria-controls="public-language-menu"
            onClick={() => setLanguageMenuOpen((open) => !open)}
          >
            <span>{selectedLanguage.label}</span>
            <ChevronDown className="public-language-chevron" size={14} aria-hidden="true" />
          </button>
          {languageMenuOpen && (
            <div
              className="public-language-menu"
              id="public-language-menu"
              role="menu"
              aria-label={text.language}
              onKeyDown={handleLanguageMenuKeyDown}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setLanguageMenuOpen(false);
              }}
            >
              {languageOptions.map((option) => {
                const isSelected = option.value === language;
                return (
                  <button
                    className="public-language-option"
                    key={option.value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setLanguage(option.value);
                      localStorage.setItem("dar-al-ilm-language", option.value);
                      setLanguageMenuOpen(false);
                      languageTriggerRef.current?.focus();
                    }}
                  >
                    <span>{option.label}</span>
                    {isSelected && <Check size={15} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      {!showAllBooks && (
        <section className="public-search-hero">
          <p className="public-search-eyebrow">{text.eyebrow}</p>
          <p className="public-search-description">{text.description}</p>
          {searchForm}
        </section>
      )}

      {!loading && !error && !query.trim() && !showAllBooks && recentBooks.length > 0 && (
        <section className="public-recent" aria-labelledby="public-recent-heading">
          <h2 className="public-recent-heading" id="public-recent-heading">{text.recentlyAdded}</h2>
          <div className="public-recent-grid">
            {recentBooks.map((book, index) => (
              <article
                className="public-recent-card"
                key={book.id}
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="public-recent-cover">
                  {book.cover ? (
                    <img src={book.cover} alt={`Cover of ${book.title}`} loading="lazy" />
                  ) : (
                    <div className="public-book-cover-placeholder" aria-hidden="true">
                      <BookOpen size={30} />
                    </div>
                  )}
                </div>
                <div className="public-recent-info">
                  {book.category && <span className="public-recent-category">{book.category}</span>}
                  <h2>{book.title}</h2>
                  {book.author && <p>{book.author}</p>}
                </div>
              </article>
            ))}
          </div>
          <button className="public-see-all-books" type="button" onClick={() => setShowAllBooks(true)}>
            {text.seeAllBooks}
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </section>
      )}

      <section className="public-search-results" aria-live="polite" aria-busy={loading}>
        {loading && <div className="public-search-feedback" role="status">{text.loading}</div>}
        {!loading && error && <div className="public-search-feedback" role="alert">{text.loadError}</div>}
        {!loading && !error && (query.trim() || showAllBooks) && (
          <>
            <div className="public-results-toolbar">
              <p className="public-results-count">{text.bookCount(displayedBooks.length)}</p>
              {showAllBooks && (
                <button
                  className="public-back-to-recent"
                  type="button"
                  onClick={() => {
                    setShowAllBooks(false);
                    setQuery("");
                  }}
                >
                  {text.backToRecent}
                </button>
              )}
            </div>
            {displayedBooks.length ? (
              <div className="public-book-grid">
                {displayedBooks.map((book) => (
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
              <div className="public-search-feedback">{text.noResults}</div>
            )}
          </>
        )}
      </section>
      <footer className="public-search-footer">{text.footer}</footer>
    </main>
  );
}

export default PublicCatalog;
