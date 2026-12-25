import { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { DEPARTMENTS } from '../data/seedData';
import { CourseCard } from '../components/CourseCard';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';

export function CoursesPage() {
  const {
    courses,
    enrolledCourseCodes,
    totalEnrolledCredits,
    maxCredits,
    toggleEnrollment,
  } = usePortal();

  const [query, setQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');
  const [onlyEnrolled, setOnlyEnrolled] = useState(false);

  const filteredCourses = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return courses.filter((course) => {
      const isEnrolled = enrolledCourseCodes.includes(course.code);
      if (onlyEnrolled && !isEnrolled) return false;
      if (departmentFilter !== 'All' && course.department !== departmentFilter) return false;
      if (levelFilter !== 'All' && course.level !== levelFilter) return false;
      if (!normalized) return true;
      return (
        course.code.toLowerCase().includes(normalized) ||
        course.title.toLowerCase().includes(normalized) ||
        course.instructor.toLowerCase().includes(normalized) ||
        course.department.toLowerCase().includes(normalized)
      );
    });
  }, [courses, enrolledCourseCodes, query, departmentFilter, levelFilter, onlyEnrolled]);

  const remainingCredits = Math.max(0, maxCredits - totalEnrolledCredits);

  return (
    <div>
      <section className="summary-strip" aria-label="Course enrollment summary">
        <div className="summary-pill-card">
          <div>
            <div className="meta-label">Enrolled Courses</div>
            <div className="mono" style={{ fontSize: 22, fontWeight: 800 }}>
              {enrolledCourseCodes.length}
            </div>
          </div>
          <StatusBadge label="Fall 2026" tone="success" />
        </div>
        <div className="summary-pill-card">
          <div>
            <div className="meta-label">Credit Load</div>
            <div className="mono" style={{ fontSize: 22, fontWeight: 800 }}>
              {totalEnrolledCredits} / {maxCredits}
            </div>
          </div>
          <span className="meta-label">{remainingCredits} cr available</span>
        </div>
        <div className="summary-pill-card">
          <div>
            <div className="meta-label">Catalog Filter</div>
            <div style={{ fontSize: 13.5, fontWeight: 700 }}>
              {onlyEnrolled ? 'My Enrolled Only' : `Showing ${filteredCourses.length} courses`}
            </div>
          </div>
          <button
            type="button"
            className={`btn btn-sm ${onlyEnrolled ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setOnlyEnrolled((prev) => !prev)}
          >
            {onlyEnrolled ? 'Show All' : 'My Courses'}
          </button>
        </div>
      </section>

      <div className="toolbar">
        <div className="search-field">
          <Search size={16} className="search-icon" />
          <input
            type="search"
            className="input has-icon"
            placeholder="Search courses by code, title, or instructor..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search courses"
          />
        </div>

        <select
          className="select select-inline"
          value={departmentFilter}
          onChange={(event) => setDepartmentFilter(event.target.value)}
          aria-label="Filter courses by department"
        >
          <option value="All">All Departments</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>

        <select
          className="select select-inline"
          value={levelFilter}
          onChange={(event) => setLevelFilter(event.target.value)}
          aria-label="Filter courses by type"
        >
          <option value="All">Core & Electives</option>
          <option value="Core">Core Only</option>
          <option value="Elective">Electives Only</option>
        </select>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={BookOpen}
            title="No courses match your filters"
            description="Adjust your department, course type, or search query to view offerings."
            action={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setQuery('');
                  setDepartmentFilter('All');
                  setLevelFilter('All');
                  setOnlyEnrolled(false);
                }}
              >
                Reset Filters
              </button>
            }
          />
        </div>
      ) : (
        <section className="cards-grid-3">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.code}
              course={course}
              isEnrolled={enrolledCourseCodes.includes(course.code)}
              onToggleEnroll={toggleEnrollment}
            />
          ))}
        </section>
      )}
    </div>
  );
}
