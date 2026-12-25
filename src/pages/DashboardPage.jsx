import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  GraduationCap,
  Library,
  Users,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/EmptyState';
import {
  buildDepartmentStats,
  calculateAverageGPA,
  getAcademicStanding,
  getInitials,
  getStatusTone,
} from '../utils/academicHelpers';

export function DashboardPage() {
  const {
    students,
    courses,
    enrolledCourseCodes,
    totalEnrolledCredits,
    savedBooks,
    setGlobalAddModalOpen,
  } = usePortal();

  const activeStudents = students.filter((student) => student.status === 'Active');
  const deansListCount = students.filter((student) => Number(student.gpa) >= 3.7).length;
  const averageGpa = calculateAverageGPA(students);
  const departmentStats = buildDepartmentStats(students);
  const maxDeptCount = Math.max(...departmentStats.map((item) => item.count), 1);

  const enrolledCourses = courses.filter((course) =>
    enrolledCourseCodes.includes(course.code)
  );
  const topStudents = [...students].sort((a, b) => b.gpa - a.gpa).slice(0, 5);

  return (
    <div>
      <section className="hero-banner">
        <div>
          <div className="hero-kicker">Fall 2026 Academic Hub</div>
          <h2 className="hero-heading">Manage your student portal in one place.</h2>
          <p className="hero-desc">
            Track student performance, enroll in departmental courses, and save live textbooks from
            the Open Library catalog into your personal reading list.
          </p>
        </div>
        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-hero-light"
            onClick={() => setGlobalAddModalOpen(true)}
          >
            Add Student Record
          </button>
          <Link to="/courses" className="btn btn-hero-outline">
            Explore Courses
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="kpi-grid" aria-label="Academic statistics">
        <StatCard
          label="Total Students"
          value={students.length}
          meta={`${activeStudents.length} currently active`}
          icon={Users}
          accent="blue"
        />
        <StatCard
          label="Average GPA"
          value={averageGpa}
          meta={`${deansListCount} on Dean's List (≥ 3.70)`}
          icon={Award}
          accent="green"
        />
        <StatCard
          label="Enrolled Courses"
          value={enrolledCourses.length}
          meta={`${totalEnrolledCredits} credit hours this term`}
          icon={BookOpen}
          accent="amber"
        />
        <StatCard
          label="Saved Resources"
          value={savedBooks.length}
          meta="Synced from Academic Library"
          icon={Bookmark}
          accent="slate"
        />
      </section>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Department Distribution</h3>
              <p className="card-subtitle">Student headcount and average GPA across programs</p>
            </div>
            <Link to="/students" className="btn btn-ghost btn-sm">
              View All
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body">
            {departmentStats.length === 0 ? (
              <EmptyState
                icon={GraduationCap}
                title="No department records yet"
                description="Add student records to see program distribution and average GPAs."
              />
            ) : (
              <div className="dept-chart">
                {departmentStats.map(({ department, count, avgGpa }) => {
                  const widthPct = Math.max(8, Math.round((count / maxDeptCount) * 100));
                  return (
                    <div key={department} className="dept-bar-row">
                      <div className="dept-bar-header">
                        <span className="dept-bar-name">{department}</span>
                        <span className="dept-bar-meta mono">
                          {count} student{count > 1 ? 's' : ''} · {avgGpa.toFixed(2)} avg GPA
                        </span>
                      </div>
                      <div className="dept-bar-track">
                        <div className="dept-bar-fill" style={{ width: `${widthPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">My Enrolled Courses</h3>
              <p className="card-subtitle">Current Fall 2026 schedule</p>
            </div>
            <Link to="/courses" className="btn btn-ghost btn-sm">
              Manage
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body">
            {enrolledCourses.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No courses enrolled"
                description="Browse the course catalog to enroll in Fall 2026 classes."
                action={
                  <Link to="/courses" className="btn btn-primary btn-sm">
                    Browse Courses
                  </Link>
                }
              />
            ) : (
              <div className="inline-list">
                {enrolledCourses.map(({ code, title, instructor, schedule, credits }) => (
                  <div key={code} className="mini-item">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="course-code">{code}</span>
                        <strong style={{ fontSize: 13.5 }}>{title}</strong>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 4 }}>
                        {instructor} · {schedule}
                      </div>
                    </div>
                    <StatusBadge label={`${credits} cr`} tone="primary" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Top Academic Performers</h3>
              <p className="card-subtitle">Highest cumulative GPAs across enrolled departments</p>
            </div>
            <Link to="/students" className="btn btn-ghost btn-sm">
              Open Directory
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="table-scroll">
            <table className="data-table" style={{ minWidth: 520 }}>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Department</th>
                  <th>GPA</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {topStudents.map((student) => {
                  const standing = getAcademicStanding(student.gpa);
                  return (
                    <tr key={student.id}>
                      <td>
                        <div className="student-cell">
                          <div className="avatar">{getInitials(student.name)}</div>
                          <div>
                            <Link to={`/students/${student.id}`} className="student-name-link">
                              {student.name}
                            </Link>
                            <div className="student-sub mono">{student.rollNo}</div>
                          </div>
                        </div>
                      </td>
                      <td>{student.department}</td>
                      <td>
                        <div className="mono" style={{ fontWeight: 700 }}>
                          {Number(student.gpa).toFixed(2)}
                        </div>
                        <div className="student-sub">{standing.label}</div>
                      </td>
                      <td>
                        <StatusBadge label={student.status} tone={getStatusTone(student.status)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Saved Reading List</h3>
              <p className="card-subtitle">Bookmarked textbooks from Open Library</p>
            </div>
            <Link to="/library" className="btn btn-ghost btn-sm">
              Open Library
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body">
            {savedBooks.length === 0 ? (
              <EmptyState
                icon={Library}
                title="Reading list is empty"
                description="Search textbooks in the Academic Library and save titles for quick reference."
                action={
                  <Link to="/library" className="btn btn-primary btn-sm">
                    Browse Library
                  </Link>
                }
              />
            ) : (
              <div className="inline-list">
                {savedBooks.slice(0, 4).map((book) => (
                  <div key={book.key} className="mini-item">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{book.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>
                        {book.author}
                        {book.year ? ` · ${book.year}` : ''}
                      </div>
                    </div>
                    <StatusBadge label="Saved" tone="success" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
