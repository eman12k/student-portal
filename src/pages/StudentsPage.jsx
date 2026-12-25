import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpDown,
  Download,
  Eye,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { DEPARTMENTS, STUDENT_STATUSES } from '../data/seedData';
import {
  calculateAverageGPA,
  exportStudentsToCSV,
  getAcademicStanding,
  getInitials,
  getStatusTone,
} from '../utils/academicHelpers';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/EmptyState';
import { StudentModal } from '../components/StudentModal';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function StudentsPage() {
  const { students, updateStudent, deleteStudent, setGlobalAddModalOpen, notify } = usePortal();

  const [query, setQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: 'gpa', direction: 'desc' });
  const [viewMode, setViewMode] = useState('table');
  const [editingStudent, setEditingStudent] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const filteredStudents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return students
      .filter((student) => {
        const matchesDept =
          departmentFilter === 'All' || student.department === departmentFilter;
        const matchesStatus = statusFilter === 'All' || student.status === statusFilter;
        const matchesSearch =
          !normalizedQuery ||
          student.name.toLowerCase().includes(normalizedQuery) ||
          student.rollNo.toLowerCase().includes(normalizedQuery) ||
          student.email.toLowerCase().includes(normalizedQuery) ||
          student.department.toLowerCase().includes(normalizedQuery);
        return matchesDept && matchesStatus && matchesSearch;
      })
      .sort((a, b) => {
        const { key, direction } = sortConfig;
        const multiplier = direction === 'asc' ? 1 : -1;
        if (key === 'gpa' || key === 'semester') {
          return (Number(a[key]) - Number(b[key])) * multiplier;
        }
        return String(a[key]).localeCompare(String(b[key])) * multiplier;
      });
  }, [students, query, departmentFilter, statusFilter, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleClearFilters = () => {
    setQuery('');
    setDepartmentFilter('All');
    setStatusFilter('All');
  };

  const handleExport = () => {
    exportStudentsToCSV(filteredStudents);
    notify(`Exported ${filteredStudents.length} student record(s) to CSV.`, 'info');
  };

  const hasActiveFilters =
    query.trim() !== '' || departmentFilter !== 'All' || statusFilter !== 'All';

  return (
    <div>
      <section className="summary-strip" aria-label="Filtered cohort summary">
        <div className="summary-pill-card">
          <div>
            <div className="meta-label">Matching Records</div>
            <div className="mono" style={{ fontSize: 22, fontWeight: 800 }}>
              {filteredStudents.length}
            </div>
          </div>
          <span className="meta-label">of {students.length} total</span>
        </div>
        <div className="summary-pill-card">
          <div>
            <div className="meta-label">Average GPA</div>
            <div className="mono" style={{ fontSize: 22, fontWeight: 800 }}>
              {calculateAverageGPA(filteredStudents)}
            </div>
          </div>
          <StatusBadge label="4.00 Scale" tone="primary" />
        </div>
        <div className="summary-pill-card">
          <div>
            <div className="meta-label">Quick Actions</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-secondary)' }}>
              Export or enroll students
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExport}
            disabled={filteredStudents.length === 0}
          >
            <Download size={14} />
            CSV
          </button>
        </div>
      </section>

      <div className="toolbar">
        <div className="search-field">
          <Search size={16} className="search-icon" />
          <input
            type="search"
            className="input has-icon"
            placeholder="Search by name, roll number, email, or department..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search students"
          />
        </div>

        <select
          className="select select-inline"
          value={departmentFilter}
          onChange={(event) => setDepartmentFilter(event.target.value)}
          aria-label="Filter by department"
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
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          {STUDENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleClearFilters}>
            Clear Filters
          </button>
        )}

        <div className="view-toggle" role="group" aria-label="View layout">
          <button
            type="button"
            className={viewMode === 'table' ? 'active' : ''}
            onClick={() => setViewMode('table')}
            aria-label="Table view"
          >
            <List size={16} />
          </button>
          <button
            type="button"
            className={viewMode === 'grid' ? 'active' : ''}
            onClick={() => setViewMode('grid')}
            aria-label="Card grid view"
          >
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>

      {filteredStudents.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Users}
            title="No matching student records"
            description="Try adjusting your search query or filters, or add a new student profile."
            action={
              <div style={{ display: 'flex', gap: 10 }}>
                {hasActiveFilters && (
                  <button type="button" className="btn btn-secondary" onClick={handleClearFilters}>
                    Reset Filters
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setGlobalAddModalOpen(true)}
                >
                  <Plus size={15} />
                  Add Student
                </button>
              </div>
            }
          />
        </div>
      ) : viewMode === 'table' ? (
        <section className="card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>
                    <button type="button" className="sort-btn" onClick={() => handleSort('name')}>
                      Student <ArrowUpDown size={13} />
                    </button>
                  </th>
                  <th>
                    <button type="button" className="sort-btn" onClick={() => handleSort('rollNo')}>
                      Roll No <ArrowUpDown size={13} />
                    </button>
                  </th>
                  <th>Department</th>
                  <th>
                    <button
                      type="button"
                      className="sort-btn"
                      onClick={() => handleSort('semester')}
                    >
                      Semester <ArrowUpDown size={13} />
                    </button>
                  </th>
                  <th>
                    <button type="button" className="sort-btn" onClick={() => handleSort('gpa')}>
                      GPA <ArrowUpDown size={13} />
                    </button>
                  </th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => {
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
                            <div className="student-sub">{student.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="mono nowrap" style={{ fontWeight: 600 }}>
                        {student.rollNo}
                      </td>
                      <td>{student.department}</td>
                      <td className="mono nowrap">Sem {student.semester}</td>
                      <td className="nowrap">
                        <div className="mono" style={{ fontWeight: 700 }}>
                          {Number(student.gpa).toFixed(2)}
                        </div>
                        <div className="student-sub">{standing.label}</div>
                      </td>
                      <td>
                        <StatusBadge label={student.status} tone={getStatusTone(student.status)} />
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="row-actions">
                          <Link
                            to={`/students/${student.id}`}
                            className="icon-btn"
                            title="View profile"
                            aria-label={`View ${student.name}`}
                          >
                            <Eye size={16} />
                          </Link>
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => setEditingStudent(student)}
                            title="Edit student"
                            aria-label={`Edit ${student.name}`}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn danger"
                            onClick={() => setPendingDelete(student)}
                            title="Delete student"
                            aria-label={`Delete ${student.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="cards-grid-3">
          {filteredStudents.map((student) => (
            <article key={student.id} className="student-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="avatar">{getInitials(student.name)}</div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <Link
                    to={`/students/${student.id}`}
                    className="student-name-link"
                    style={{ display: 'block', fontSize: 15 }}
                  >
                    {student.name}
                  </Link>
                  <div className="student-sub mono">{student.rollNo}</div>
                </div>
                <StatusBadge label={student.status} tone={getStatusTone(student.status)} />
              </div>

              <div className="student-card-meta">
                <div>
                  <span className="meta-label">Department</span>
                  <span className="meta-value">{student.department}</span>
                </div>
                <div>
                  <span className="meta-label">GPA</span>
                  <span className="meta-value mono">{Number(student.gpa).toFixed(2)}</span>
                </div>
                <div>
                  <span className="meta-label">Semester</span>
                  <span className="meta-value mono">Semester {student.semester}</span>
                </div>
                <div>
                  <span className="meta-label">Standing</span>
                  <span className="meta-value">{getAcademicStanding(student.gpa).label}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                <Link
                  to={`/students/${student.id}`}
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1 }}
                >
                  <Eye size={14} />
                  Profile
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setEditingStudent(student)}
                  aria-label={`Edit ${student.name}`}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-danger-soft btn-sm"
                  onClick={() => setPendingDelete(student)}
                  aria-label={`Delete ${student.name}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <StudentModal
        open={Boolean(editingStudent)}
        initialStudent={editingStudent}
        existingStudents={students}
        onSave={(updates) => updateStudent(editingStudent.id, updates)}
        onClose={() => setEditingStudent(null)}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Student Record"
        message={
          pendingDelete
            ? `Are you sure you want to permanently remove ${pendingDelete.name} (${pendingDelete.rollNo})?`
            : ''
        }
        confirmLabel="Delete Record"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          deleteStudent(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
