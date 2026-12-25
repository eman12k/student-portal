import { useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck, BookOpen, ExternalLink, X } from 'lucide-react';
import { formatCoverUrl } from '../utils/academicHelpers';
import { StatusBadge } from './StatusBadge';

export function BookDetailModal({ book, isSaved, onToggleSave, onClose }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [book]);

  useEffect(() => {
    if (!book) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [book, onClose]);

  if (!book) return null;

  const coverUrl = formatCoverUrl(book.coverId, 'L');
  const openLibraryUrl = `https://openlibrary.org${book.key}`;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="book-modal-title" className="modal-title">
            Academic Resource Details
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close details">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            <div
              style={{
                width: 140,
                height: 200,
                borderRadius: 10,
                overflow: 'hidden',
                border: '1px solid var(--border)',
                background: 'var(--brand-soft)',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              {coverUrl && !imgFailed ? (
                <img
                  src={coverUrl}
                  alt={book.title}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  onLoad={(event) => {
                    if (event.currentTarget.naturalWidth < 20) setImgFailed(true);
                  }}
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <BookOpen size={36} color="#1e40af" />
              )}
            </div>

            <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800, letterSpacing: '-0.02em' }}>
                {book.title}
              </h3>
              <div style={{ color: 'var(--ink-secondary)', fontWeight: 500 }}>
                By {book.author}
              </div>

              <div className="detail-list" style={{ marginTop: 4 }}>
                <div>
                  <div className="detail-item-label">First Published</div>
                  <div className="detail-item-value mono">{book.year ?? 'N/A'}</div>
                </div>
                <div>
                  <div className="detail-item-label">Editions</div>
                  <div className="detail-item-value mono">{book.editionCount}</div>
                </div>
              </div>

              {book.subjects && book.subjects.length > 0 && (
                <div>
                  <div className="detail-item-label" style={{ marginBottom: 6 }}>
                    Key Subjects
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {book.subjects.map((subject) => (
                      <StatusBadge key={subject} label={subject} tone="primary" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <a
            href={openLibraryUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary"
          >
            Open Library Page
            <ExternalLink size={14} />
          </a>
          <button
            type="button"
            className={`btn ${isSaved ? 'btn-success-soft' : 'btn-primary'}`}
            onClick={() => onToggleSave(book)}
          >
            {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
            {isSaved ? 'Saved in Reading List' : 'Save to Reading List'}
          </button>
        </div>
      </div>
    </div>
  );
}
