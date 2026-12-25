import { Check, Clock, Plus, User, Users } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export function CourseCard({ course, isEnrolled, onToggleEnroll }) {
  const {
    code,
    title,
    department,
    semester,
    credits,
    instructor,
    schedule,
    seats,
    enrolledCount,
    level,
    description,
  } = course;

  const displayEnrolled = enrolledCount + (isEnrolled ? 1 : 0);

  return (
    <article className={`course-card ${isEnrolled ? 'enrolled' : ''}`}>
      <div className="course-code-row">
        <span className="course-code">{code}</span>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <StatusBadge label={level} tone={level === 'Core' ? 'primary' : 'neutral'} />
          {isEnrolled && <StatusBadge label="Enrolled" tone="success" />}
        </div>
      </div>

      <div>
        <h3 className="course-title">{title}</h3>
        <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>
          {department} · Semester {semester}
        </div>
      </div>

      <p className="course-desc">{description}</p>

      <div className="course-info-list">
        <div className="course-info-item">
          <User size={14} color="#64748b" />
          <span>{instructor}</span>
        </div>
        <div className="course-info-item">
          <Clock size={14} color="#64748b" />
          <span>{schedule}</span>
        </div>
        <div className="course-info-item">
          <Users size={14} color="#64748b" />
          <span className="tabular">
            {displayEnrolled} / {seats} seats filled
          </span>
        </div>
      </div>

      <div className="course-footer">
        <span className="mono" style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-primary)' }}>
          {credits} Credit{credits > 1 ? 's' : ''}
        </span>

        <button
          type="button"
          className={`btn btn-sm ${isEnrolled ? 'btn-danger-soft' : 'btn-primary'}`}
          onClick={() => onToggleEnroll(code)}
        >
          {isEnrolled ? (
            <>
              <Check size={14} />
              Drop Course
            </>
          ) : (
            <>
              <Plus size={14} />
              Enroll
            </>
          )}
        </button>
      </div>
    </article>
  );
}
