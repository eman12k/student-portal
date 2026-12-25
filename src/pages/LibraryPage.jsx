import { useEffect, useState } from 'react';
import { Bookmark, Globe, Library, Search } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { LIBRARY_TOPICS } from '../data/seedData';
import { normalizeBookDoc } from '../utils/academicHelpers';
import { BookCard } from '../components/BookCard';
import { BookDetailModal } from '../components/BookDetailModal';
import { EmptyState } from '../components/EmptyState';
import { ErrorBanner } from '../components/ErrorBanner';
import { LoadingSkeleton } from '../components/LoadingSkeleton';

export function LibraryPage() {
  const { savedBooks, toggleSaveBook } = usePortal();

  const [inputQuery, setInputQuery] = useState('computer science');
  const [activeQuery, setActiveQuery] = useState('computer science');
  const [retryToken, setRetryToken] = useState(0);
  const [activeTab, setActiveTab] = useState('discover');

  const [books, setBooks] = useState([]);
  const [totalFound, setTotalFound] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError('');

      try {
        const endpoint =
          `https://openlibrary.org/search.json?q=${encodeURIComponent(activeQuery)}` +
          `&limit=12&fields=key,title,author_name,first_publish_year,cover_i,subject,edition_count`;

        const response = await fetch(endpoint, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Open Library API returned HTTP ${response.status}.`);
        }

        const data = await response.json();
        const docs = Array.isArray(data.docs) ? data.docs : [];
        const normalized = docs.filter((doc) => doc.key && doc.title).map(normalizeBookDoc);

        setBooks(normalized);
        setTotalFound(Number(data.numFound || normalized.length));
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(
          err.message || 'Network error while fetching textbooks from Open Library API.'
        );
        setBooks([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();

    return () => controller.abort();
  }, [activeQuery, retryToken]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const cleaned = inputQuery.trim();
    if (!cleaned) return;
    setActiveTab('discover');
    setActiveQuery(cleaned);
  };

  const handleSelectTopic = (topicQuery) => {
    setInputQuery(topicQuery);
    setActiveQuery(topicQuery);
    setActiveTab('discover');
  };

  const isBookSaved = (bookKey) => Boolean(savedBooks.find((item) => item.key === bookKey));

  const visibleBooks = activeTab === 'saved' ? savedBooks : books;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'discover' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('discover')}
          >
            <Library size={15} />
            Discover Textbooks
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'saved' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('saved')}
          >
            <Bookmark size={15} />
            Saved Reading List ({savedBooks.length})
          </button>
        </div>

        <span className="api-attribution">
          <Globe size={13} color="#1e40af" />
          Live Public API: Open Library Search
        </span>
      </div>

      {activeTab === 'discover' && (
        <>
          <form onSubmit={handleSearchSubmit} className="toolbar">
            <div className="search-field">
              <Search size={16} className="search-icon" />
              <input
                type="search"
                className="input has-icon"
                placeholder="Search academic books, authors, or topics..."
                value={inputQuery}
                onChange={(event) => setInputQuery(event.target.value)}
                aria-label="Search Open Library books"
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Search size={15} />
              Search Books
            </button>
          </form>

          <div className="topic-chips" aria-label="Quick subject filters">
            {LIBRARY_TOPICS.map(({ label, query }) => (
              <button
                key={query}
                type="button"
                className={`chip ${activeQuery === query ? 'active' : ''}`}
                onClick={() => handleSelectTopic(query)}
              >
                {label}
              </button>
            ))}
          </div>

          {!loading && !error && (
            <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginBottom: 14 }}>
              Showing <strong style={{ color: 'var(--ink-primary)' }}>{books.length}</strong> of{' '}
              <span className="mono">{totalFound.toLocaleString()}</span> results for{' '}
              <strong style={{ color: 'var(--ink-primary)' }}>“{activeQuery}”</strong>
            </div>
          )}

          {error && (
            <ErrorBanner
              message={error}
              onRetry={() => setRetryToken((prev) => prev + 1)}
            />
          )}

          {loading ? (
            <LoadingSkeleton count={6} />
          ) : books.length === 0 && !error ? (
            <div className="card">
              <EmptyState
                icon={Library}
                title="No books found"
                description="Try searching a broader subject term or selecting one of the topic chips above."
              />
            </div>
          ) : (
            <section className="cards-grid-3">
              {books.map((book) => (
                <BookCard
                  key={book.key}
                  book={book}
                  isSaved={isBookSaved(book.key)}
                  onToggleSave={toggleSaveBook}
                  onViewDetails={setSelectedBook}
                />
              ))}
            </section>
          )}
        </>
      )}

      {activeTab === 'saved' && (
        <>
          {visibleBooks.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={Bookmark}
                title="No saved books yet"
                description="Bookmark any textbook from the Discover tab to build your personal study list."
                action={
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setActiveTab('discover')}
                  >
                    Discover Textbooks
                  </button>
                }
              />
            </div>
          ) : (
            <section className="cards-grid-3">
              {visibleBooks.map((book) => (
                <BookCard
                  key={book.key}
                  book={book}
                  isSaved
                  onToggleSave={toggleSaveBook}
                  onViewDetails={setSelectedBook}
                />
              ))}
            </section>
          )}
        </>
      )}

      <BookDetailModal
        book={selectedBook}
        isSaved={selectedBook ? isBookSaved(selectedBook.key) : false}
        onToggleSave={toggleSaveBook}
        onClose={() => setSelectedBook(null)}
      />
    </div>
  );
}
