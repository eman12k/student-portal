import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  Library,
  Menu,
  Plus,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { StudentModal } from './StudentModal';
import { ToastContainer } from './ToastContainer';

const PAGE_META = {
  '/': {
    title: 'Academic Dashboard',
    subtitle: 'Overview of student records, course enrollments, and saved study resources',
  },
  '/students': {
    title: 'Student Records',
    subtitle: 'Search, filter, sort, and manage enrolled student profiles',
  },
  '/courses': {
    title: 'Course Explorer',
    subtitle: 'Browse departmental offerings and manage your semester enrollment',
  },
  '/library': {
    title: 'Academic Library',
    subtitle: 'Search live textbooks and reading resources powered by Open Library API',
  },
};

export function Layout({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  const {
    students,
    enrolledCourseCodes,
    totalEnrolledCredits,
    maxCredits,
    savedBooks,
    globalAddModalOpen,
    setGlobalAddModalOpen,
    addStudent,
    resetDemoData,
  } = usePortal();

  const isProfileRoute = location.pathname.startsWith('/students/');
  const pageInfo = isProfileRoute
    ? {
        title: 'Student Profile',
        subtitle: 'Detailed academic standing, advising notes, and enrolled courses',
      }
    : PAGE_META[location.pathname] || PAGE_META['/'];

  const creditPercent = Math.min(100, Math.round((totalEnrolledCredits / maxCredits) * 100));

  const navLinks = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/students', label: 'Students', icon: Users, count: students.length },
    { to: '/courses', label: 'Courses', icon: BookOpen, count: enrolledCourseCodes.length },
    { to: '/library', label: 'Academic Library', icon: Library, count: savedBooks.length },
  ];

  const handleGlobalSave = (data) => {
    const created = addStudent(data);
    navigate(`/students/${created.id}`);
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${drawerOpen ? 'open' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar ${drawerOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-brand">
          <div className="brand-mark" aria-hidden="true">
            <GraduationCap size={21} />
          </div>
          <div>
            <div className="brand-title">UniPulse</div>
            <div className="brand-sub">Student Portal</div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation"
          >
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-section-label">Workspace</div>
        <nav className="sidebar-nav">
          {navLinks.map(({ to, label, icon: Icon, count, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setDrawerOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {typeof count === 'number' && <span className="nav-count">{count}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="term-card">
            <div className="term-card-label">Active Term</div>
            <div className="term-card-title">Fall 2026 Semester</div>
            <div className="term-progress-track">
              <div className="term-progress-fill" style={{ width: `${creditPercent}%` }} />
            </div>
            <div className="term-progress-meta">
              <span className="tabular">{totalEnrolledCredits} / {maxCredits} credits</span>
              <span className="mono">{creditPercent}%</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ justifyContent: 'flex-start' }}
            onClick={resetDemoData}
          >
            <RotateCcw size={14} />
            Reset Demo Data
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h1 className="page-title">{pageInfo.title}</h1>
              <p className="page-subtitle">{pageInfo.subtitle}</p>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setGlobalAddModalOpen(true)}
              aria-label="Add Student"
            >
              <Plus size={16} />
              <span className="btn-label-desktop">Add Student</span>
            </button>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>

      <StudentModal
        open={globalAddModalOpen}
        existingStudents={students}
        onSave={handleGlobalSave}
        onClose={() => setGlobalAddModalOpen(false)}
      />

      <ToastContainer />
    </div>
  );
}
