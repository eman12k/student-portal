import { useState } from 'react';
import { Bookmark, BookmarkCheck, BookOpen, Eye } from 'lucide-react';
import { formatCoverUrl } from '../utils/academicHelpers';

export function BookCard({ book, isSaved, onToggleSave, onViewDetails }) {
  const [imgFailed, setImgFailed] = useState(false);
  const coverUrl = formatCoverUrl(book.coverId, 'M');

  return (
    <article className="book-card">
      <div className="book-cover-wrap">
        {coverUrl && !imgFailed ? (
          <img
            src={coverUrl}
            alt={`Cover of ${book.title}`}
            loading="lazy"
            onLoad={(event) => {
              if (event.currentTarget.naturalWidth < 20 || event.currentTarget.naturalHeight < 20) {
                setImgFailed(true);
              }
            }}
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="book-cover-fallback">
            <BookOpen size={30} />
            <span style={{ fontSize: 12, fontWeight: 600 }}>{book.title}</span>
          </div>
        )}
      </div>

      <div className="book-body">
        <h3 className="book-title" title={book.title}>
          {book.title}
        </h3>
        <div className="book-author">{book.author}</div>

        <div className="book-meta">
          {book.year && <span className="mono">{book.year}</span>}
          {book.year && <span>·</span>}
          <span>{book.editionCount} edition{book.editionCount > 1 ? 's' : ''}</span>
        </div>

        <div className="book-actions">
          <button
            type="button"
            className={`btn btn-sm ${isSaved ? 'btn-success-soft' : 'btn-primary'}`}
            style={{ flex: 1 }}
            onClick={() => onToggleSave(book)}
          >
            {isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
            {isSaved ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onViewDetails(book)}
            aria-label={`View details for ${book.title}`}
          >
            <Eye size={14} />
            Details
          </button>
        </div>
      </div>
    </article>
  );
}
