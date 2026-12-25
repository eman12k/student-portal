export function LoadingSkeleton({ count = 6 }) {
  const placeholders = Array.from({ length: count }, (_, idx) => idx);

  return (
    <div className="cards-grid-3" aria-label="Loading resources" role="status">
      {placeholders.map((idx) => (
        <div key={idx} className="book-card">
          <div className="book-cover-wrap skeleton" style={{ borderRadius: 0 }} />
          <div className="book-body">
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line medium" />
            <div className="skeleton skeleton-line short" style={{ marginTop: 6 }} />
          </div>
        </div>
      ))}
    </div>
  );
}
