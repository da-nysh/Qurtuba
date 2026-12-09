import React, { useEffect, useMemo, useRef, useState } from "react";
import libraryLogo from "./assets/library-logo.png";
import loginLogo from "./assets/qurtuba-logo.png";
import {
  Archive,
  ArrowDownWideNarrow,
  ArrowUpRight,
  BookCopy,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  Clock3,
  Eye,
  EyeOff,
  ImagePlus,
  Library,
  ListFilter,
  Menu,
  Plus,
  Search,
  Settings,
  UsersRound,
  X,
} from "lucide-react";

const translations = {
  en: {
    library: "Library", overview: "Overview", catalog: "Book catalog", circulation: "Circulation",
    archive: "Archive", reports: "Reports", settings: "Settings",
    search: "Search titles, authors, ISBN…", welcome: "Library administration", subtitle: "Manage your collection and lending activity.",
    addBook: "Add a book", addItems: "Add Items", manageItems: "Manage Items", totalBooks: "Total books", available: "Available now", checkedOut: "Checked out", members: "Active members",
    collection: "Your collection", viewAll: "View all", allBooks: "All books", availableOnly: "Available", borrowed: "Borrowed",
    allCategories: "All categories", sortBy: "Recently added", title: "Title", author: "Author", category: "Category", language: "Language",
    viewOption: "View", large: "Large", content: "Content", details: "Details",
    copies: "Copies", availableCopies: "available", issue: "Issue book", returnBook: "Return", archiveBook: "Archive",
    noBooks: "No books found", noBooksHint: "Try a different search or add a new title to your collection.",
    recentActivity: "Recent activity", dueSoon: "Due soon", dueToday: "Due today", dueOn: "Due", borrower: "Borrower",
    addTitle: "Add a new book", editDetails: "Add a title to your library collection.", bookTitle: "Book title", bookTitleHint: "e.g. The Study Quran",
    bookAuthor: "Author", bookAuthorHint: "Author name", isbn: "ISBN (optional)", volumes: "Volumes", volumesHint: "Number or volume range",
    publisher: "Publisher", publisherHint: "Publisher name", researcher: "Researcher", researcherHint: "Researcher name", bookCategory: "Category",
    bookLanguage: "Book language", numberCopies: "Number of copies", cancel: "Cancel", saveBook: "Add to library",
    coverUpload: "Book cover", coverDrop: "Drop a cover here or click to browse", coverTypes: "JPG, PNG, or WebP · up to 10 MB",
    coverTypeError: "Choose a JPG, PNG, or WebP image.", coverSizeError: "Cover image must be 10 MB or smaller.",
    coverReadError: "This image could not be opened. Try another image.", removeCover: "Remove cover",
    issueTitle: "Issue a book", issueDetails: "Record this book loan and its return date.", memberName: "Member name",
    memberHint: "Enter the member’s full name", dueDate: "Due date", confirmIssue: "Confirm issue",
    bookAdded: "Book added to your collection", bookUpdated: "Book details updated", bookDetails: "Book details", editBook: "Edit details",
    copiesBelowLoans: "Copies cannot be fewer than the copies currently on loan.", bookIssued: "Book issued successfully", bookReturned: "Book returned to the library",
    bookArchived: "Book moved to archive", remove: "Remove", confirmRemove: "Permanently remove this book and its loan history?",
    cannotArchive: "Return all copies before archiving this book.", noAvailable: "No copies are currently available.",
    activeLoans: "Active loans", overdue: "Overdue", overdueLabel: "Overdue", dueLabel: "Due",
    today: "Today", collections: "Collections", searchResults: "Search results", emptyArchive: "Your archive is empty",
    emptyLoans: "No books are currently on loan.", menu: "Open menu", close: "Close", languageLabel: "Interface language",
    membersWithLoans: "members with current loans",
    databaseLoading: "Loading books…", databaseUnavailable: "Database unavailable", retry: "Retry",
    passwordRequired: "Enter the site password to continue.", passwordLabel: "Password", signIn: "Login",
    signingIn: "Verifying…", incorrectPassword: "Incorrect password. Try again.", authUnavailable: "Could not connect to authentication.",
    authChecking: "Checking access…", logout: "Lock site",
    categorySelectError: "Choose a category from the list.", noCategoryMatches: "No categories match.",
  },
  ur: {
    library: "لائبریری", overview: "جائزہ", catalog: "کتابوں کی فہرست", circulation: "کتابوں کا اجرا",
    archive: "محفوظ شدہ", reports: "رپورٹس", settings: "ترتیبات",
    search: "عنوان، مصنف یا ISBN تلاش کریں…", welcome: "لائبریری انتظام", subtitle: "کتابوں اور اجرا کے انتظامات۔",
    addBook: "کتاب شامل کریں", addItems: "کتابیں شامل کریں", manageItems: "اشیاء کا انتظام", totalBooks: "کل کتابیں", available: "دستیاب", checkedOut: "جاری شدہ", members: "فعال اراکین",
    collection: "آپ کا ذخیرہ", viewAll: "سب دیکھیں", allBooks: "تمام کتابیں", availableOnly: "دستیاب", borrowed: "ادھار",
    allCategories: "تمام زمرے", sortBy: "نئی شامل کردہ", title: "عنوان", author: "مصنف", category: "زمرہ", language: "زبان",
    viewOption: "منظر", large: "بڑا", content: "مواد", details: "تفصیلات",
    copies: "نسخے", availableCopies: "دستیاب", issue: "کتاب جاری کریں", returnBook: "واپس کریں", archiveBook: "محفوظ کریں",
    noBooks: "کوئی کتاب نہیں ملی", noBooksHint: "تلاش تبدیل کریں یا نئی کتاب شامل کریں۔",
    recentActivity: "حالیہ سرگرمی", dueSoon: "جلد واپسی", dueToday: "آج واپسی", dueOn: "واپسی", borrower: "قاری",
    addTitle: "نئی کتاب شامل کریں", editDetails: "اپنے ذخیرے میں کتاب شامل کریں۔", bookTitle: "کتاب کا عنوان", bookTitleHint: "مثلاً مطالعہ قرآن",
    bookAuthor: "مصنف", bookAuthorHint: "مصنف کا نام", isbn: "ISBN (اختیاری)", volumes: "المجلدات", volumesHint: "جلدوں کی تعداد",
    publisher: "الناشر", publisherHint: "ناشر کا نام", researcher: "المحقق", researcherHint: "محقق کا نام", bookCategory: "زمرہ",
    bookLanguage: "کتاب کی زبان", numberCopies: "نسخوں کی تعداد", cancel: "منسوخ", saveBook: "لائبریری میں شامل کریں",
    coverUpload: "کتاب کا سرورق", coverDrop: "سرورق یہاں چھوڑیں یا منتخب کرنے کے لیے کلک کریں", coverTypes: "JPG، PNG یا WebP · زیادہ سے زیادہ 10 MB",
    coverTypeError: "JPG، PNG یا WebP تصویر منتخب کریں۔", coverSizeError: "سرورق کی تصویر 10 MB یا اس سے کم ہونی چاہیے۔",
    coverReadError: "یہ تصویر نہیں کھل سکی۔ دوسری تصویر آزمائیں۔", removeCover: "سرورق ہٹائیں",
    issueTitle: "کتاب جاری کریں", issueDetails: "کتاب کا اجرا اور واپسی کی تاریخ درج کریں۔", memberName: "رکن کا نام",
    memberHint: "رکن کا پورا نام درج کریں", dueDate: "واپسی کی تاریخ", confirmIssue: "اجرا کی تصدیق",
    bookAdded: "کتاب ذخیرے میں شامل ہو گئی", bookUpdated: "کتاب کی تفصیلات اپ ڈیٹ ہو گئیں", bookDetails: "کتاب کی تفصیلات", editBook: "تفصیلات میں ترمیم",
    copiesBelowLoans: "نسخوں کی تعداد جاری شدہ نسخوں سے کم نہیں ہو سکتی۔", bookIssued: "کتاب کامیابی سے جاری ہوئی", bookReturned: "کتاب لائبریری میں واپس آ گئی",
    bookArchived: "کتاب محفوظ شدہ فہرست میں منتقل ہوئی", remove: "حذف کریں", confirmRemove: "کیا آپ اس کتاب اور اس کی تاریخ کو مستقل حذف کرنا چاہتے ہیں؟",
    cannotArchive: "محفوظ کرنے سے پہلے تمام نسخے واپس کریں۔", noAvailable: "فی الحال کوئی نسخہ دستیاب نہیں۔",
    activeLoans: "فعال اجرا", overdue: "تاخیر شدہ", overdueLabel: "تاخیر", dueLabel: "واپسی",
    today: "آج", collections: "مجموعے", searchResults: "تلاش کے نتائج", emptyArchive: "محفوظ فہرست خالی ہے",
    emptyLoans: "فی الحال کوئی کتاب جاری نہیں۔", menu: "مینو کھولیں", close: "بند کریں", languageLabel: "انٹرفیس کی زبان",
    membersWithLoans: "موجودہ اجرا والے اراکین",
    databaseLoading: "کتابیں لوڈ ہو رہی ہیں…", databaseUnavailable: "ڈیٹابیس سے رابطہ نہیں ہو سکا۔", retry: "دوبارہ کوشش کریں",
    passwordRequired: "جاری رکھنے کے لیے سائٹ کا پاس ورڈ درج کریں۔", passwordLabel: "پاس ورڈ", signIn: "لائبریری کھولیں",
    signingIn: "تصدیق ہو رہی ہے…", incorrectPassword: "پاس ورڈ درست نہیں۔ دوبارہ کوشش کریں۔", authUnavailable: "تصدیق سے رابطہ نہیں ہو سکا۔",
    authChecking: "رسائی کی جانچ ہو رہی ہے…", logout: "سائٹ مقفل کریں",
    categorySelectError: "فہرست سے زمرہ منتخب کریں۔", noCategoryMatches: "کوئی زمرہ نہیں ملا۔",
  },
  ar: {
    library: "المكتبة", overview: "نظرة عامة", catalog: "فهرس الكتب", circulation: "الإعارة",
    archive: "الأرشيف", reports: "التقارير", settings: "الإعدادات",
    search: "ابحث عن العنوان أو المؤلف أو ISBN…", welcome: "إدارة المكتبة", subtitle: "إدارة الكتب والإعارات والمخزون.",
    addBook: "أضف كتابًا", addItems: "أضف كتبًا", manageItems: "إدارة العناصر", totalBooks: "إجمالي الكتب", available: "متاح الآن", checkedOut: "مُعار", members: "الأعضاء النشطون",
    collection: "مجموعتك", viewAll: "عرض الكل", allBooks: "كل الكتب", availableOnly: "متاح", borrowed: "مُعار",
    allCategories: "كل التصنيفات", sortBy: "أُضيف حديثًا", title: "العنوان", author: "المؤلف", category: "التصنيف", language: "اللغة",
    viewOption: "العرض", large: "كبير", content: "محتوى", details: "تفاصيل",
    copies: "النسخ", availableCopies: "متاح", issue: "إعارة الكتاب", returnBook: "إرجاع", archiveBook: "أرشفة",
    noBooks: "لم يتم العثور على كتب", noBooksHint: "جرّب بحثًا آخر أو أضف عنوانًا جديدًا إلى مجموعتك.",
    recentActivity: "النشاط الأخير", dueSoon: "قريب الاستحقاق", dueToday: "مستحق اليوم", dueOn: "الاستحقاق", borrower: "المستعير",
    addTitle: "أضف كتابًا جديدًا", editDetails: "أضف عنوانًا إلى مجموعة مكتبتك.", bookTitle: "عنوان الكتاب", bookTitleHint: "مثال: دراسة القرآن",
    bookAuthor: "المؤلف", bookAuthorHint: "اسم المؤلف", isbn: "ISBN (اختياري)", volumes: "المجلدات", volumesHint: "عدد المجلدات",
    publisher: "الناشر", publisherHint: "اسم الناشر", researcher: "المحقق", researcherHint: "اسم المحقق", bookCategory: "التصنيف",
    bookLanguage: "لغة الكتاب", numberCopies: "عدد النسخ", cancel: "إلغاء", saveBook: "أضف إلى المكتبة",
    coverUpload: "غلاف الكتاب", coverDrop: "أفلت الغلاف هنا أو انقر للاستعراض", coverTypes: "JPG أو PNG أو WebP · حتى 10 MB",
    coverTypeError: "اختر صورة بصيغة JPG أو PNG أو WebP.", coverSizeError: "يجب ألا يتجاوز حجم الغلاف 10 MB.",
    coverReadError: "تعذر فتح هذه الصورة. جرّب صورة أخرى.", removeCover: "إزالة الغلاف",
    issueTitle: "إعارة كتاب", issueDetails: "سجّل إعارة الكتاب وتاريخ إرجاعه.", memberName: "اسم العضو",
    memberHint: "أدخل الاسم الكامل للعضو", dueDate: "تاريخ الإرجاع", confirmIssue: "تأكيد الإعارة",
    bookAdded: "تمت إضافة الكتاب إلى مجموعتك", bookUpdated: "تم تحديث تفاصيل الكتاب", bookDetails: "تفاصيل الكتاب", editBook: "تعديل التفاصيل",
    copiesBelowLoans: "لا يمكن أن يقل عدد النسخ عن عدد النسخ المُعارة حاليًا.", bookIssued: "تمت إعارة الكتاب بنجاح", bookReturned: "أُعيد الكتاب إلى المكتبة",
    bookArchived: "نُقل الكتاب إلى الأرشيف", remove: "حذف", confirmRemove: "هل تريد حذف هذا الكتاب وسجل إعارته نهائيًا؟",
    cannotArchive: "أعِد جميع النسخ قبل أرشفة هذا الكتاب.", noAvailable: "لا توجد نسخ متاحة حاليًا.",
    activeLoans: "الإعارات النشطة", overdue: "متأخر", overdueLabel: "متأخر", dueLabel: "الاستحقاق",
    today: "اليوم", collections: "المجموعات", searchResults: "نتائج البحث", emptyArchive: "الأرشيف فارغ",
    emptyLoans: "لا توجد كتب مُعارة حاليًا.", menu: "افتح القائمة", close: "إغلاق", languageLabel: "لغة الواجهة",
    membersWithLoans: "أعضاء لديهم إعارات حالية",
    databaseLoading: "جارٍ تحميل الكتب…", databaseUnavailable: "تعذر الاتصال بقاعدة البيانات.", retry: "إعادة المحاولة",
    passwordRequired: "أدخل كلمة مرور الموقع للمتابعة.", passwordLabel: "كلمة المرور", signIn: "فتح المكتبة",
    signingIn: "جارٍ التحقق…", incorrectPassword: "كلمة المرور غير صحيحة. حاول مرة أخرى.", authUnavailable: "تعذر الاتصال بخدمة المصادقة.",
    authChecking: "جارٍ التحقق من الوصول…", logout: "قفل الموقع",
    categorySelectError: "اختر تصنيفًا من القائمة.", noCategoryMatches: "لا توجد تصنيفات مطابقة.",
  },
};

const navItems = [
  { id: "catalog", icon: Library },
  { id: "manage", icon: Plus },
  { id: "circulation", icon: BookCopy },
  { id: "archive", icon: Archive },
  { id: "reports", icon: ArrowUpRight },
];

const coverThemes = {
  emerald: { background: "#245e4b", ink: "#f4eed5", accent: "#c5dba7" },
  sand: { background: "#a92836", ink: "#f5e8c8", accent: "#e5c678" },
  blue: { background: "#15549a", ink: "#f4edcf", accent: "#d3d9d5" },
  rose: { background: "#bf4a35", ink: "#201e1c", accent: "#f0d69f" },
  gold: { background: "#efcb53", ink: "#253138", accent: "#fff1bd" },
  plum: { background: "#44354e", ink: "#f0e4c2", accent: "#c9b57e" },
  teal: { background: "#3697a0", ink: "#f4efd6", accent: "#c3d9ca" },
  clay: { background: "#c45137", ink: "#211f1c", accent: "#eed090" },
  night: { background: "#26343b", ink: "#f1e5c2", accent: "#c6b37d" },
};

const MAX_COVER_FILE_SIZE = 10 * 1024 * 1024;
const COVER_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

async function prepareCoverImage(file, messages) {
  if (!COVER_IMAGE_TYPES.includes(file.type)) throw new Error(messages.coverTypeError);
  if (file.size > MAX_COVER_FILE_SIZE) throw new Error(messages.coverSizeError);

  const imageUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = imageUrl;
    await image.decode();

    const scale = Math.min(1, 720 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error(messages.coverReadError);

    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch {
    throw new Error(messages.coverReadError);
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

function formatDate(dateString, locale) {
  if (!dateString) return "";
  return new Intl.DateTimeFormat(locale === "ur" ? "ur-PK" : locale === "ar" ? "ar" : "en", {
    month: "short", day: "numeric",
  }).format(new Date(`${dateString}T12:00:00`));
}

function BookCover({ book, compact = false }) {
  const theme = coverThemes[book.color] || coverThemes.emerald;
  return (
    <div className={`book-cover${compact ? " book-cover-compact" : ""}`} style={book.cover ? undefined : { background: theme.background, color: theme.ink }}>
      {book.cover ? <img className="uploaded-cover-image" src={book.cover} alt={`${book.title} cover`} /> : (
        <div className="cover-frame">
          <span className="cover-mark">✳</span>
          <span className="cover-arabic" lang="ar">كِتَاب</span>
          <span className="cover-title">{book.title}</span>
          <span className="cover-rule" style={{ background: theme.accent }} />
          <span className="cover-author">{book.author}</span>
          <span className="cover-footer">QURTUBA LIBRARY</span>
        </div>
      )}
    </div>
  );
}

function SearchableSelect({ id, name, options, defaultValue, label, noMatches }) {
  const [query, setQuery] = useState(defaultValue);
  const [selectedValue, setSelectedValue] = useState(defaultValue);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const filteredOptions = options.filter((option) => option.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));

  const selectOption = (option) => {
    setQuery(option);
    setSelectedValue(option);
    setIsOpen(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!filteredOptions.length) {
        setIsOpen(true);
        return;
      }
      setIsOpen(true);
      setActiveIndex((index) => {
        if (!isOpen) return event.key === "ArrowDown" ? 0 : filteredOptions.length - 1;
        return Math.max(0, Math.min(filteredOptions.length - 1, index + (event.key === "ArrowDown" ? 1 : -1)));
      });
    } else if (event.key === "Enter" && isOpen && filteredOptions[activeIndex]) {
      event.preventDefault();
      selectOption(filteredOptions[activeIndex]);
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div className="searchable-select" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
    }}>
      <Search size={14} className="searchable-select-icon" aria-hidden="true" />
      <input
        id={id}
        name={name}
        type="text"
        role="combobox"
        aria-label={label}
        aria-autocomplete="list"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${id}-listbox` : undefined}
        aria-activedescendant={isOpen && filteredOptions[activeIndex] ? `${id}-option-${activeIndex}` : undefined}
        autoComplete="off"
        required
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setSelectedValue("");
          setActiveIndex(0);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
      />
      <ChevronDown size={14} className="searchable-select-chevron" aria-hidden="true" />
      {isOpen && (
        <div className="searchable-select-menu">
          {filteredOptions.length ? (
            <div id={`${id}-listbox`} className="searchable-select-options" role="listbox">
              {filteredOptions.map((option, index) => (
                <button
                  id={`${id}-option-${index}`}
                  key={option}
                  type="button"
                  role="option"
                  aria-selected={selectedValue === option}
                  className={`searchable-select-option${activeIndex === index ? " active" : ""}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectOption(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          ) : (
            <div className="searchable-select-empty" role="status">{noMatches}</div>
          )}
        </div>
      )}
    </div>
  );
}

function App() {
  const [books, setBooks] = useState([]);
  const [authenticated, setAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [booksLoading, setBooksLoading] = useState(true);
  const [databaseError, setDatabaseError] = useState("");
  const [language, setLanguage] = useState(() => localStorage.getItem("dar-al-ilm-language") || "en");
  const [activePage, setActivePage] = useState("catalog");
  const [search, setSearch] = useState("");
  const [availability, setAvailability] = useState("all");
  const [category, setCategory] = useState("all");
  const [sortMode, setSortMode] = useState("recent");
  const [viewMode, setViewMode] = useState("content");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [coverPreview, setCoverPreview] = useState("");
  const [coverError, setCoverError] = useState("");
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const coverInputRef = useRef(null);

  const t = translations[language];
  const isRtl = language !== "en";
  const locale = language;

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/session")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Authentication request failed.");
        if (!cancelled) {
          setAuthenticated(result.authenticated === true);
          setUsername(result.username || "");
        }
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Could not check site authentication.", error);
          setAuthError(t.authUnavailable);
        }
      })
      .finally(() => {
        if (!cancelled) setAuthLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!authenticated) return undefined;
    let cancelled = false;
    const fetchBooks = async () => {
      try {
        const response = await fetch("/api/books");
        const savedBooks = await response.json();
        if (response.status === 401) {
          if (!cancelled) setAuthenticated(false);
          return;
        }
        if (!response.ok) throw new Error(savedBooks.error || "Database request failed.");
        if (!Array.isArray(savedBooks)) throw new Error("Database returned an invalid book collection.");
        try {
          localStorage.removeItem("dar-al-ilm-library-v1");
        } catch (error) {
          console.error("Could not clear the previous browser library data.", error);
        }
        if (!cancelled) setBooks(savedBooks);
      } catch (error) {
        if (!cancelled) {
          console.error("Could not load the library database.", error);
          setDatabaseError(error instanceof Error ? error.message : "Database request failed.");
        }
      } finally {
        if (!cancelled) setBooksLoading(false);
      }
    };
    fetchBooks();
    return () => { cancelled = true; };
  }, [authenticated]);

  const submitLogin = async (event) => {
    event.preventDefault();
    setAuthSubmitting(true);
    setAuthError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(response.status === 401 ? t.incorrectPassword : result.error || t.authUnavailable);
      setPassword("");
      setUsername(result.username || username);
      setAuthenticated(true);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : t.authUnavailable);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const logout = async () => {
    setProfileMenuOpen(false);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Could not lock the site.");
      setAuthenticated(false);
      setUsername("");
      setBooks([]);
      setDatabaseError("");
    } catch (error) {
      console.error("Could not end the site session.", error);
      notify(t.authUnavailable);
    }
  };

  const saveBooks = async (updated) => {
    if (booksLoading || databaseError) {
      notify(t.databaseUnavailable);
      return false;
    }
    try {
      const response = await fetch("/api/books", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      const savedBooks = await response.json();
      if (response.status === 401) {
        setAuthenticated(false);
        return false;
      }
      if (!response.ok) throw new Error(savedBooks.error || "Database request failed.");
      if (!Array.isArray(savedBooks)) throw new Error("Database returned an invalid book collection.");
      setBooks(savedBooks);
      return true;
    } catch (error) {
      console.error("Could not save the library database.", error);
      notify(t.databaseUnavailable);
      return false;
    }
  };

  const openAddModal = () => {
    setCoverPreview("");
    setCoverError("");
    setModal({ type: "add" });
  };

  const openEditModal = (book) => {
    setCoverPreview(book.cover || "");
    setCoverError("");
    setModal({ type: "edit", bookId: book.id });
  };

  const handleCoverFile = async (file) => {
    if (!file) return;
    setCoverError("");
    try {
      setCoverPreview(await prepareCoverImage(file, t));
    } catch (error) {
      setCoverError(error instanceof Error ? error.message : t.coverReadError);
    }
  };

  const activeBooks = books.filter((book) => !book.archived);
  const archivedBooks = books.filter((book) => book.archived);
  const allLoans = activeBooks.flatMap((book) => book.loans.map((loan) => ({ ...loan, book })));
  const availableCount = activeBooks.reduce((total, book) => total + Math.max(0, book.copies - book.loans.length), 0);
  const activeMembers = new Set(allLoans.map((loan) => loan.borrower.trim().toLowerCase())).size;
  const categories = [...new Set(activeBooks.map((book) => book.category))].sort();
  const categoryOptions = [...new Set([
    ...categories,
    "Qur'an", "Hadith", "Seerah", "Spirituality", "History", "Fiqh", "Children", "Other",
    "العقيدة", "الفرق والردود", "التفسير", "علوم القرآن وأصول التفسير", "التجويد والقراءات",
    "كتب السنة", "شروح الحديث", "التخريج والأطراف", "العلل والسؤلات الحديثية", "علوم الحديث",
    "أصول الفقه", "علوم الفقه والقواعد الفقهية",
  ])].sort();

  const displayedBooks = useMemo(() => {
    let result = activePage === "archive" ? archivedBooks : activeBooks;
    const query = search.trim().toLowerCase();
    if (query) result = result.filter((book) =>
      [book.title, book.author, book.category, book.language, book.isbn, book.volumes, book.publisher, book.researcher].some((value) => value?.toLowerCase().includes(query)),
    );
    if (activePage !== "archive" && availability === "available") result = result.filter((book) => book.copies > book.loans.length);
    if (activePage !== "archive" && availability === "borrowed") result = result.filter((book) => book.loans.length > 0);
    if (category !== "all") result = result.filter((book) => book.category === category);
    if (sortMode === "title") result = [...result].sort((a, b) => a.title.localeCompare(b.title));
    return result;
  }, [activePage, archivedBooks, activeBooks, availability, category, search, sortMode]);

  const updateBook = (bookId, updater) => saveBooks(books.map((book) => book.id === bookId ? updater(book) : book));

  const handleAddBook = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const existingBook = modal?.type === "edit" ? books.find((book) => book.id === modal.bookId) : null;
    const selectedCategory = data.get("category");
    if (typeof selectedCategory !== "string" ||
        (!categoryOptions.includes(selectedCategory) && selectedCategory !== existingBook?.category)) {
      notify(t.categorySelectError);
      return;
    }
    const copies = Math.max(1, Number(data.get("copies")) || 1);
    if (existingBook && copies < existingBook.loans.length) {
      notify(t.copiesBelowLoans);
      return;
    }
    const book = {
      ...(existingBook || {}),
      id: existingBook?.id || `b-${Date.now()}`,
      title: data.get("title").trim(),
      author: data.get("author").trim(),
      isbn: data.get("isbn").trim(),
      volumes: data.get("volumes").trim(),
      publisher: data.get("publisher").trim(),
      researcher: data.get("researcher").trim(),
      category: selectedCategory,
      language: data.get("language"),
      copies,
      loans: existingBook?.loans || [],
      archived: existingBook?.archived || false,
      cover: coverPreview || null,
      color: existingBook?.color || Object.keys(coverThemes)[Math.floor(Math.random() * Object.keys(coverThemes).length)],
    };
    if (existingBook) {
      if (!await updateBook(existingBook.id, () => book)) return;
    } else if (!await saveBooks([book, ...books])) return;
    setModal(null);
    setCoverPreview("");
    if (!existingBook) setActivePage("manage");
    notify(existingBook ? t.bookUpdated : t.bookAdded);
  };

  const handleIssue = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const book = books.find((item) => item.id === modal.bookId);
    if (!book || book.loans.length >= book.copies) {
      setModal(null);
      notify(t.noAvailable);
      return;
    }
    const loan = { id: `l-${Date.now()}`, borrower: data.get("borrower").trim(), dueDate: data.get("dueDate") };
    if (!await updateBook(book.id, (item) => ({ ...item, loans: [...item.loans, loan] }))) return;
    setModal(null);
    notify(t.bookIssued);
  };

  const returnLoan = async (bookId, loanId) => {
    if (await updateBook(bookId, (book) => ({ ...book, loans: book.loans.filter((loan) => loan.id !== loanId) }))) {
      notify(t.bookReturned);
    }
  };

  const archiveBook = async (book) => {
    if (book.loans.length) {
      notify(t.cannotArchive);
      return;
    }
    if (await updateBook(book.id, (item) => ({ ...item, archived: true }))) notify(t.bookArchived);
  };

  const removeBook = async (book) => {
    if (!window.confirm(t.confirmRemove)) return;
    await saveBooks(books.filter((item) => item.id !== book.id));
  };

  const openIssueModal = (book) => {
    if (book.loans.length >= book.copies) {
      notify(t.noAvailable);
      return;
    }
    setModal({ type: "issue", bookId: book.id });
  };

  const pageTitle = activePage === "archive" ? t.archive : activePage === "circulation" ? t.circulation : activePage === "manage" ? t.manageItems : t.collection;
  const pageBooks = activePage === "overview" ? displayedBooks.slice(0, 6) : displayedBooks;
  const isCatalogView = ["overview", "catalog", "manage", "archive"].includes(activePage);
  const editingBook = modal?.type === "edit" ? books.find((book) => book.id === modal.bookId) : null;

  const renderBookCard = (book) => {
    const available = book.copies - book.loans.length;
    const showDetails = () => setModal({ type: "details", bookId: book.id });
    return (
      <article className="book-card" key={book.id}>
        <div className="book-card-cover">
          <button className="book-cover-button" type="button" aria-label={`${t.bookDetails}: ${book.title}`} onClick={showDetails}>
            <BookCover book={book} />
          </button>
          {book.archived && <span className="archived-ribbon">{t.archive}</span>}
        </div>
        <div className="book-card-info">
          <div className="book-card-heading">
            <div className="book-card-titles">
              <button className="book-title-button" type="button" onClick={showDetails} aria-label={`${t.bookDetails}: ${book.title}`}>
                <h3 title={book.title}>{book.title}</h3>
              </button>
            </div>
          </div>
          <div className="book-meta">
            <span className="category-chip">{book.category}</span>
          </div>
          <div className="book-card-footer">
            <span className={`availability-dot${available === 0 ? " unavailable" : ""}`} />
            <span>{available} {t.availableCopies}</span>
          </div>
          {book.archived && (
            <button className="card-issue-button restore-button" type="button" onClick={() => updateBook(book.id, (item) => ({ ...item, archived: false }))}>
              <Library size={15} /> {t.allBooks}
            </button>
          )}
        </div>
      </article>
    );
  };

  const renderViewOptions = () => (
    <div className="view-options" role="group" aria-label={t.viewOption}>
      {["large", "content", "details"].map((mode) => (
        <button
          key={mode}
          type="button"
          className={`view-option${viewMode === mode ? " selected" : ""}`}
          aria-pressed={viewMode === mode}
          onClick={() => setViewMode(mode)}
        >
          {t[mode]}
        </button>
      ))}
    </div>
  );

  const renderLoans = (loans) => (
    <div className="loan-list">
      {loans.length === 0 ? (
        <div className="empty-state compact-empty"><span className="empty-icon"><BookOpen size={22} /></span><strong>{t.emptyLoans}</strong></div>
      ) : loans.map(({ id, borrower, dueDate, book }) => {
        const late = dueDate < new Date().toISOString().slice(0, 10);
        const dueToday = dueDate === new Date().toISOString().slice(0, 10);
        return (
          <div className="loan-row" key={id}>
            <BookCover book={book} compact />
            <div className="loan-details">
              <strong>{book.title}</strong>
              <span>{borrower}</span>
            </div>
            <span className={`due-badge${late ? " due-late" : dueToday ? " due-today" : ""}`}>
              <CalendarDays size={13} /> {late ? t.overdueLabel : dueToday ? t.dueToday : t.dueLabel} {formatDate(dueDate, locale)}
            </span>
            <button className="return-button" type="button" onClick={() => returnLoan(book.id, id)}><Check size={14} /> {t.returnBook}</button>
          </div>
        );
      })}
    </div>
  );

  if (authLoading) {
    return <main className="auth-page" dir={isRtl ? "rtl" : "ltr"}><p role="status">{t.authChecking}</p></main>;
  }

  if (!authenticated) {
    return (
      <main className="auth-page" dir={isRtl ? "rtl" : "ltr"}>
        <form className="auth-card" onSubmit={submitLogin}>
          <div className="auth-brand"><img src={loginLogo} alt="" /><span><strong>{language === "ur" ? "قرطبہ" : language === "ar" ? "قرطبة" : "Qurtuba"}</strong><small>{t.library}</small></span></div>
          <label className="auth-language-select">
            <span aria-hidden="true">文</span>
            <select aria-label={t.languageLabel} value={language} onChange={(event) => {
              setLanguage(event.target.value);
              localStorage.setItem("dar-al-ilm-language", event.target.value);
            }}>
              <option value="en">English</option>
              <option value="ur">اردو</option>
              <option value="ar">العربية</option>
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
          <div className="auth-form">
            <h1>Library Managment</h1>
            <label className="auth-field auth-username-field">
              <span className="auth-label">Username</span>
              <input autoComplete="username" aria-label="Username" value={username} onChange={(event) => setUsername(event.target.value)} required />
            </label>
            <label className="auth-field auth-password-field">
              <span className="auth-label">{t.passwordLabel}</span>
              <input autoComplete="current-password" autoFocus type={passwordVisible ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} required />
              <button className="auth-password-toggle" type="button" onClick={() => setPasswordVisible((visible) => !visible)} aria-label={passwordVisible ? "Hide password" : "Show password"}>
                {passwordVisible ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </label>
            {authError && <p className="auth-error" role="alert">{authError}</p>}
            <button className="primary-button auth-submit" type="submit" disabled={authSubmitting}>
              {authSubmitting ? t.signingIn : t.signIn}
            </button>
          </div>
        </form>
      </main>
    );
  }

  return (
    <div className={`app-shell${isRtl ? " rtl" : ""}`} dir={isRtl ? "rtl" : "ltr"}>
      <aside className={`sidebar${mobileNav ? " sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><img className="brand-logo" src={libraryLogo} alt="" aria-hidden="true" /></div>
          <div><strong>Qurtuba</strong><span>{t.library}</span></div>
          <button className="icon-button sidebar-close" aria-label={t.close} onClick={() => setMobileNav(false)}><X size={19} /></button>
        </div>
        <nav className="main-nav" aria-label={t.library}>
          {navItems.map(({ id, icon: Icon }) => (
            <button key={id} type="button" className={`nav-item${activePage === id ? " active" : ""}`} onClick={() => { setActivePage(id); setMobileNav(false); }}>
              <Icon size={18} strokeWidth={1.8} /><span>{id === "catalog" ? t.library : id === "manage" ? t.manageItems : t[id]}</span>
              {id === "circulation" && allLoans.length > 0 && <span className="nav-count">{allLoans.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-divider" />
        <div className="sidebar-label">{t.collections}</div>
        <button className="nav-item collection-nav" type="button" onClick={() => { setActivePage("catalog"); setCategory("all"); }}>
          <span className="collection-dot" /><span>{t.allBooks}</span><span className="nav-count">{activeBooks.length}</span>
        </button>
        {categories.slice(0, 3).map((item, index) => (
          <button className="nav-item collection-nav" key={item} type="button" onClick={() => { setActivePage("catalog"); setCategory(item); }}>
            <span className={`collection-dot dot-${index + 1}`} /><span>{item}</span>
          </button>
        ))}
        <div className="sidebar-bottom">
          <div className="sidebar-divider" />
          <button className="nav-item" type="button" onClick={() => setModal({ type: "language" })}><Settings size={17} /><span>{t.settings}</span></button>
          <div className="profile-card">
            <div className="avatar">{(username || "Admin").charAt(0).toUpperCase()}</div>
            <div className="profile-info"><strong>{username || "Admin"}</strong><span>Library admin</span></div>
          </div>
        </div>
      </aside>
      {mobileNav && <button className="mobile-backdrop" aria-label={t.close} onClick={() => setMobileNav(false)} />}

      <main className="main-content">
        <header className="topbar">
          <button className="icon-button mobile-menu" type="button" aria-label={t.menu} onClick={() => setMobileNav(true)}><Menu size={21} /></button>
          <label className="topbar-search">
            <Search size={16} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} aria-label={t.search} />
            {search && <button className="search-clear" type="button" aria-label={t.close} onClick={() => setSearch("")}><X size={14} /></button>}
          </label>
          <div className="topbar-actions">
            <label className="language-select"><span className="language-globe">文</span><select aria-label={t.languageLabel} value={language} onChange={(event) => { setLanguage(event.target.value); localStorage.setItem("dar-al-ilm-language", event.target.value); }}><option value="en">English</option><option value="ur">اردو</option><option value="ar">العربية</option></select><ChevronDown size={13} /></label>
            <span className="topbar-divider" />
            <div
              className="profile-menu"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setProfileMenuOpen(false);
              }}
            >
              <button
                className="profile-mini"
                type="button"
                aria-haspopup="menu"
                aria-expanded={profileMenuOpen}
                onClick={() => setProfileMenuOpen((open) => !open)}
              >
                <span className="avatar avatar-small">{(username || "Admin").charAt(0).toUpperCase()}</span>
                <span>{username || "Admin"}</span>
                <ChevronDown size={13} aria-hidden="true" />
              </button>
              {profileMenuOpen && (
                <div className="profile-dropdown" role="menu">
                  <button type="button" role="menuitem" onClick={logout}>{t.logout}</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-wrap">
          {activePage !== "reports" && (
            <section className="welcome-row">
              <div className="welcome-copy">
                <h1>{activePage === "overview" || activePage === "catalog" ? t.welcome : pageTitle}</h1>
              </div>
              <button className="primary-button add-book-button" type="button" onClick={openAddModal}><Plus size={17} /> {t.addBook}</button>
            </section>
          )}

          {(activePage === "overview" || activePage === "catalog") && (
            <>
              <section className="stats-grid" aria-label={t.overview}>
                <div className="stat-card stat-primary">
                  <div className="stat-top"><span className="stat-icon"><BookOpen size={19} /></span></div>
                  <span className="stat-number">{activeBooks.reduce((sum, book) => sum + book.copies, 0)}</span>
                  <span className="stat-label">{t.totalBooks}</span>
                  <span className="stat-footnote">{activeBooks.length} unique titles</span>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span className="stat-icon sage"><Library size={18} /></span><span className="stat-context">{t.today}</span></div>
                  <span className="stat-number">{availableCount}</span>
                  <span className="stat-label">{t.available}</span>
                  <span className="stat-progress"><i style={{ width: `${activeBooks.reduce((sum, book) => sum + book.copies, 0) ? (availableCount / activeBooks.reduce((sum, book) => sum + book.copies, 0)) * 100 : 0}%` }} /></span>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span className="stat-icon amber"><BookCopy size={18} /></span><span className="stat-context"><Clock3 size={13} /> {t.activeLoans}</span></div>
                  <span className="stat-number">{allLoans.length.toString().padStart(2, "0")}</span>
                  <span className="stat-label">{t.checkedOut}</span>
                  <span className="stat-footnote">{allLoans.filter((loan) => loan.dueDate < new Date().toISOString().slice(0, 10)).length} {t.overdue.toLowerCase()}</span>
                </div>
                <div className="stat-card">
                  <div className="stat-top"><span className="stat-icon lilac"><UsersRound size={18} /></span><span className="stat-context">{t.circulation}</span></div>
                  <span className="stat-number">{activeMembers}</span>
                  <span className="stat-label">{t.members}</span>
                  <span className="stat-footnote">{t.membersWithLoans}</span>
                </div>
              </section>

            </>
          )}

          {activePage === "circulation" ? (
            <section className="content-panel">
              <div className="section-heading panel-heading">
                <div><span className="section-kicker">LOAN DESK</span><h2>{t.activeLoans}</h2><p>{allLoans.length} {t.activeLoans.toLowerCase()}</p></div>
                <div className="panel-icon"><BookCopy size={20} /></div>
              </div>
              {renderLoans(allLoans)}
            </section>
          ) : isCatalogView ? (
            <>
              <section className="catalog-section">
                {activePage !== "manage" && (
                  <div className="section-heading catalog-heading">
                    <div className={activePage === "catalog" ? "catalog-titlebar" : ""}>
                      {activePage !== "catalog" && <span className="section-kicker">{activePage === "archive" ? "PAST COLLECTION" : "CURATED WITH CARE"}</span>}
                      <h2>{activePage === "overview" ? t.collection : pageTitle}</h2>
                    </div>
                  {activePage === "overview" && <button className="text-button" type="button" onClick={() => setActivePage("catalog")}>{t.viewAll}<ChevronLeft size={15} /></button>}
                  {activePage === "catalog" && (
                    <div className="catalog-tools">
                      <button className="sort-button" type="button" onClick={() => setSortMode((mode) => mode === "recent" ? "title" : "recent")}><span>{sortMode === "recent" ? t.title : t.sortBy}</span><ArrowDownWideNarrow size={15} /></button>
                      <label className="category-select"><ListFilter size={14} /><select value={category} aria-label={t.allCategories} onChange={(event) => setCategory(event.target.value)}><option value="all">{t.allCategories}</option>{categoryOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select><ChevronDown size={13} /></label>
                      {renderViewOptions()}
                    </div>
                  )}
                </div>
                )}
                <div className="catalog-toolbar">
                  <div className="filter-tabs">
                    {[["all", t.allBooks], ["available", t.availableOnly], ["borrowed", t.borrowed]].map(([key, label]) => (
                      <button key={key} type="button" className={availability === key ? "selected" : ""} onClick={() => setAvailability(key)}>{label}{key === "borrowed" && <span className="tab-count">{allLoans.length}</span>}</button>
                    ))}
                  </div>
                  <div className="catalog-tools">
                    {activePage !== "catalog" && (
                      <>
                        <label className="category-select"><ListFilter size={15} /><select value={category} aria-label={t.allCategories} onChange={(event) => setCategory(event.target.value)}><option value="all">{t.allCategories}</option>{categoryOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select><ChevronDown size={13} /></label>
                        <button className="sort-button" type="button" onClick={() => setSortMode((mode) => mode === "recent" ? "title" : "recent")}><ArrowDownWideNarrow size={15} /><span>{sortMode === "recent" ? t.sortBy : t.title}</span></button>
                        {renderViewOptions()}
                      </>
                    )}
                  </div>
                </div>
                {booksLoading ? (
                  <div className="empty-state" aria-live="polite"><strong>{t.databaseLoading}</strong></div>
                ) : databaseError ? (
                  <div className="empty-state" role="alert">
                    <strong>{t.databaseUnavailable}</strong>
                    <p>{databaseError}</p>
                    <button className="secondary-button" type="button" onClick={() => window.location.reload()}>{t.retry}</button>
                  </div>
                ) : pageBooks.length ? (
                  viewMode === "details" ? (
                    <div className="book-details-table-wrap">
                      <table className="book-details-table">
                        <thead><tr>
                          <th>{t.title}</th><th>{t.category}</th><th>{t.language}</th><th>{t.volumes}</th>
                          <th>{t.publisher}</th><th>{t.researcher}</th><th>{t.copies}</th><th>{t.availableCopies}</th>
                        </tr></thead>
                        <tbody>{pageBooks.map((book) => (
                          <tr key={book.id}>
                            <td><button className="details-book-link" type="button" onClick={() => setModal({ type: "details", bookId: book.id })}>
                              <strong>{book.title}</strong><small>{book.author}</small>
                            </button></td>
                            <td>{book.category}</td><td>{book.language}</td><td>{book.volumes || "—"}</td>
                            <td>{book.publisher || "—"}</td><td>{book.researcher || "—"}</td>
                            <td>{book.copies}</td><td>{book.copies - book.loans.length}</td>
                          </tr>
                        ))}</tbody>
                      </table>
                    </div>
                  ) : (
                    <div className={`book-grid view-${viewMode}`}>{pageBooks.map(renderBookCard)}</div>
                  )
                ) : (
                  <div className="empty-state"><span className="empty-icon"><BookOpen size={25} /></span><strong>{activePage === "archive" && !search ? t.emptyArchive : t.noBooks}</strong><p>{t.noBooksHint}</p></div>
                )}
              </section>
            </>
          ) : activePage === "reports" ? (
            <section className="content-panel report-panel">
              <div className="section-heading panel-heading"><div><span className="section-kicker">LIBRARY INSIGHTS</span><h2>{t.reports}</h2><p>A snapshot of your collection and lending activity.</p></div><div className="panel-icon"><ArrowUpRight size={20} /></div></div>
              <div className="report-stats"><div><span>{t.totalBooks}</span><strong>{activeBooks.reduce((sum, book) => sum + book.copies, 0)}</strong></div><div><span>{t.activeLoans}</span><strong>{allLoans.length}</strong></div><div><span>{t.archive}</span><strong>{archivedBooks.length}</strong></div><div><span>{t.members}</span><strong>{activeMembers}</strong></div></div>
              <div className="report-list-title"><h3>Collection by category</h3><span>{activeBooks.length} titles</span></div>
              {categories.map((item) => { const count = activeBooks.filter((book) => book.category === item).length; return <div className="category-report" key={item}><span>{item}</span><div className="report-track"><i style={{ width: `${Math.max(8, (count / Math.max(activeBooks.length, 1)) * 100)}%` }} /></div><strong>{count}</strong></div>; })}
            </section>
          ) : null}

          <footer className="page-footer"><span>© 2026 Qurtuba Library</span><span>Administrator workspace</span></footer>
        </div>
      </main>

      {(modal?.type === "add" || (modal?.type === "edit" && editingBook)) && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
          <form className="modal-card add-book-modal" onSubmit={handleAddBook}>
            <div className="modal-header"><div><span className="section-kicker">COLLECTION</span><h2>{editingBook ? t.editBook : t.addTitle}</h2><p>{editingBook ? editingBook.title : t.editDetails}</p></div><button className="icon-button" type="button" aria-label={t.close} onClick={() => setModal(null)}><X size={19} /></button></div>
            <label className="field-label">{t.bookTitle}<input name="title" placeholder={t.bookTitleHint} defaultValue={editingBook?.title || ""} required autoFocus /></label>
            <label className="field-label">{t.bookAuthor}<input name="author" placeholder={t.bookAuthorHint} defaultValue={editingBook?.author || ""} required /></label>
            <label className="field-label">{t.isbn}<input name="isbn" placeholder="978-…" defaultValue={editingBook?.isbn || ""} /></label>
            <div className="form-row">
              <label className="field-label">{t.volumes}<input name="volumes" placeholder={t.volumesHint} defaultValue={editingBook?.volumes || ""} /></label>
              <label className="field-label">{t.publisher}<input name="publisher" placeholder={t.publisherHint} defaultValue={editingBook?.publisher || ""} /></label>
            </div>
            <label className="field-label">{t.researcher}<input name="researcher" placeholder={t.researcherHint} defaultValue={editingBook?.researcher || ""} /></label>
            <div className="cover-field">
              <span className="field-label-text">{t.coverUpload}</span>
              <label
                className={`cover-dropzone${isDraggingCover ? " dragging" : ""}${coverPreview ? " has-cover" : ""}`}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    coverInputRef.current?.click();
                  }
                }}
                onDragOver={(event) => { event.preventDefault(); setIsDraggingCover(true); }}
                onDragLeave={() => setIsDraggingCover(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDraggingCover(false);
                  handleCoverFile(event.dataTransfer.files[0]);
                }}
              >
                <input
                  ref={coverInputRef}
                  className="cover-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label={t.coverUpload}
                  onChange={(event) => {
                    handleCoverFile(event.currentTarget.files[0]);
                    event.currentTarget.value = "";
                  }}
                />
                {coverPreview ? (
                  <>
                    <img className="cover-upload-preview" src={coverPreview} alt={t.coverUpload} />
                    <span className="cover-drop-copy">{t.coverDrop}</span>
                  </>
                ) : (
                  <span className="cover-drop-copy"><ImagePlus size={20} /><strong>{t.coverDrop}</strong><small>{t.coverTypes}</small></span>
                )}
              </label>
              {coverPreview && <button className="remove-cover-button" type="button" onClick={() => setCoverPreview("")}>{t.removeCover}</button>}
              {coverError && <p className="cover-upload-error" role="alert">{coverError}</p>}
            </div>
            <div className="form-row">
              <div className="field-label">
                <label htmlFor="book-category">{t.bookCategory}</label>
                <SearchableSelect id="book-category" name="category" options={editingBook && !categoryOptions.includes(editingBook.category) ? [editingBook.category, ...categoryOptions] : categoryOptions} defaultValue={editingBook?.category || "Qur'an"} label={t.bookCategory} noMatches={t.noCategoryMatches} />
              </div>
              <label className="field-label">{t.bookLanguage}<select name="language" defaultValue={editingBook?.language || "English"}><option>English</option><option>Arabic</option><option>Urdu</option><option>Other</option></select></label>
            </div>
            <label className="field-label">{t.numberCopies}<input name="copies" type="number" min={Math.max(1, editingBook?.loans.length || 0)} defaultValue={editingBook?.copies || 1} required /></label>
            <div className="modal-actions"><button className="secondary-button" type="button" onClick={() => setModal(editingBook ? { type: "details", bookId: editingBook.id } : null)}>{t.cancel}</button><button className="primary-button" type="submit"><Plus size={16} />{editingBook ? t.editBook : t.saveBook}</button></div>
          </form>
        </div>
      )}

      {modal?.type === "issue" && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
          <form className="modal-card issue-modal" onSubmit={handleIssue}>
            <div className="modal-header"><div><span className="section-kicker">LENDING DESK</span><h2>{t.issueTitle}</h2><p>{t.issueDetails}</p></div><button className="icon-button" type="button" aria-label={t.close} onClick={() => setModal(null)}><X size={19} /></button></div>
            {(() => { const book = books.find((item) => item.id === modal.bookId); return book && <div className="issue-book-preview"><BookCover book={book} compact /><div><strong>{book.title}</strong><span>{book.author}</span><small>{book.copies - book.loans.length} {t.availableCopies}</small></div></div>; })()}
            <label className="field-label">{t.memberName}<input name="borrower" placeholder={t.memberHint} required autoFocus /></label>
            <label className="field-label">{t.dueDate}<input name="dueDate" type="date" min={new Date().toISOString().slice(0, 10)} defaultValue={new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)} required /></label>
            <div className="modal-actions"><button className="secondary-button" type="button" onClick={() => setModal(null)}>{t.cancel}</button><button className="primary-button" type="submit"><Check size={16} />{t.confirmIssue}</button></div>
          </form>
        </div>
      )}

      {modal?.type === "details" && (() => {
        const book = books.find((item) => item.id === modal.bookId);
        if (!book) return null;
        const available = book.copies - book.loans.length;
        return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}><div className="modal-card book-details-modal">
          <div className="modal-header"><div><span className="section-kicker">{t.bookDetails}</span><h2>{book.title}</h2><p>{book.author}</p></div><button className="icon-button" aria-label={t.close} onClick={() => setModal(null)}><X size={19} /></button></div>
          <div className="book-details-summary">
            <BookCover book={book} compact />
            <dl className="book-details-list">
              <div><dt>{t.category}</dt><dd>{book.category}</dd></div>
              <div><dt>{t.language}</dt><dd>{book.language}</dd></div>
              {book.isbn && <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>}
              {book.volumes && <div><dt>{t.volumes}</dt><dd>{book.volumes}</dd></div>}
              {book.publisher && <div><dt>{t.publisher}</dt><dd>{book.publisher}</dd></div>}
              {book.researcher && <div><dt>{t.researcher}</dt><dd>{book.researcher}</dd></div>}
              <div><dt>{t.copies}</dt><dd>{book.copies}</dd></div>
              <div><dt>{t.availableCopies}</dt><dd>{available}</dd></div>
            </dl>
          </div>
          <div className="book-detail-actions">
            <button className="secondary-button" type="button" onClick={() => openEditModal(book)}>{t.editBook}</button>
            <button className="primary-button" type="button" disabled={book.archived || available < 1} onClick={() => setModal({ type: "issue", bookId: book.id })}><Plus size={15} />{t.issue}</button>
          </div>
          {book.loans.map((loan) => <div className="action-loan" key={loan.id}><div><strong>{loan.borrower}</strong><span>{t.dueLabel} {formatDate(loan.dueDate, locale)}</span></div><button className="return-button" onClick={() => { returnLoan(book.id, loan.id); setModal(null); }}><Check size={14} /> {t.returnBook}</button></div>)}
          {!book.archived && <button className="action-option" onClick={() => { archiveBook(book); setModal(null); }}><Archive size={16} /><span>{t.archiveBook}</span></button>}
          <button className="action-option danger-option" onClick={() => { setModal(null); removeBook(book); }}><X size={16} /><span>{t.remove}</span></button>
        </div></div>;
      })()}

      {modal?.type === "language" && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}><div className="modal-card language-modal">
          <div className="modal-header"><div><span className="section-kicker">PREFERENCES</span><h2>{t.languageLabel}</h2></div><button className="icon-button" aria-label={t.close} onClick={() => setModal(null)}><X size={19} /></button></div>
          {[["en", "English", "A"], ["ur", "اردو", "ا"], ["ar", "العربية", "ع"]].map(([value, label, icon]) => <button key={value} className={`language-option${language === value ? " language-active" : ""}`} onClick={() => { setLanguage(value); localStorage.setItem("dar-al-ilm-language", value); setModal(null); }}><span className="language-option-icon">{icon}</span><span>{label}</span>{language === value && <Check size={16} />}</button>)}
        </div></div>
      )}

      {toast && <div className="toast"><span className="toast-check"><Check size={14} /></span>{toast}</div>}
    </div>
  );
}

export default App;
