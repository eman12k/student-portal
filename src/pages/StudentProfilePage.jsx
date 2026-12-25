import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Mail,
  Pencil,
  Phone,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import {
  getAcademicStanding,
  getInitials,
  getStatusTone,
} from '../utils/academicHelpers';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/EmptyState';
import { StudentModal } from '../components/StudentModal';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function StudentProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { students, courses, enrolledCourseCodes, updateStudent, deleteStudent } = usePortal();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const student = students.find((item) => item.id === id);

  if (!student) {
    return (
      <div className="card">
        <EmptyState
          icon={Users}
          title="Student record not found"
          description="The requested profile may have been removed or the URL is incorrect."
          action={
            <Link to="/students" className="btn btn-primary">
              <ArrowLeft size={15} />
              Back to Students
            </Link>
          }
        />
      </div>
    );
  }

  const standing = getAcademicStanding(student.gpa);
  const enrolledCourses = courses.filter((course) =>
    enrolledCourseCodes.includes(course.code)
  );
  const relatedDepartmentCourses = courses.filter(
    (course) => course.department === student.department
  );

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Link to="/students" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} />
          Back to Student Records
        </Link>
      </div>

      <section className="card profile-header">
        <div className="profile-identity">
          <div className="avatar avatar-lg">{getInitials(student.name)}</div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 className="profile-name">{student.name}</h2>
              <StatusBadge label={student.status} tone={getStatusTone(student.status)} />
              <StatusBadge label={standing.label} tone={standing.tone} />
            </div>
            <div style={{ color: 'var(--ink-secondary)', marginTop: 4, fontSize: 14 }}>
              <span className="mono" style={{ fontWeight: 600 }}>
                {student.rollNo}
              </span>{' '}
              · {student.department} · Semester {student.semester}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-secondary" onClick={() => setEditOpen(true)}>
            <Pencil size={15} />
            Edit Profile
          </button>
          <button
            type="button"
            className="btn btn-danger-soft"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 size={15} />
            Delete
          </button>
        </div>
      </section>

      <div className="profile-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Academic & Contact Details</h3>
              <p className="card-subtitle">Official student enrollment information</p>
            </div>
          </div>
          <div className="card-body">
            <div className="detail-list">
              <div>
                <div className="detail-item-label">Cumulative GPA</div>
                <div className="detail-item-value mono" style={{ fontSize: 22, color: 'var(--brand)' }}>
                  {Number(student.gpa).toFixed(2)}{' '}
                  <span style={{ fontSize: 13, color: 'var(--ink-muted)', fontWeight: 500 }}>
                    / 4.00
                  </span>
                </div>
              </div>
              <div>
                <div className="detail-item-label">Academic Standing</div>
                <div className="detail-item-value">{standing.label}</div>
              </div>
              <div>
                <div className="detail-item-label" style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                  <Mail size={13} /> Email Address
                </div>
                <div className="detail-item-value">{student.email}</div>
              </div>
              <div>
                <div className="detail-item-label" style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                  <Phone size={13} /> Phone Number
                </div>
                <div className="detail-item-value">{student.phone || 'Not provided'}</div>
              </div>
              <div>
                <div className="detail-item-label" style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                  <UserCheck size={13} /> Faculty Advisor
                </div>
                <div className="detail-item-value">{student.advisor || 'Academic Advising Office'}</div>
              </div>
              <div>
                <div className="detail-item-label" style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                  <Calendar size={13} /> Enrollment Date
                </div>
                <div className="detail-item-value mono">{student.enrollmentDate || '2026-09-01'}</div>
              </div>
            </div>

            <div
              style={{
                marginTop: 20,
                paddingTop: 16,
                borderTop: '1px solid var(--border)',
              }}
            >
              <div className="detail-item-label" style={{ marginBottom: 6 }}>
                Advisor & Academic Notes
              </div>
              <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: 13.5, lineHeight: 1.6 }}>
                {student.notes || 'No academic notes recorded for this student yet.'}
              </p>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Department Courses & Active Term</h3>
              <p className="card-subtitle">
                Courses aligned with {student.department}
              </p>
            </div>
            <Link to="/courses" className="btn btn-ghost btn-sm">
              Course Explorer
            </Link>
          </div>
          <div className="card-body">
            {relatedDepartmentCourses.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No department courses listed"
                description="Visit Course Explorer to browse available university courses."
              />
            ) : (
              <div className="inline-list">
                {relatedDepartmentCourses.map((course) => {
                  const isEnrolled = enrolledCourseCodes.includes(course.code);
                  return (
                    <div key={course.code} className="mini-item">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="course-code">{course.code}</span>
                          <strong style={{ fontSize: 13.5 }}>{course.title}</strong>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 3 }}>
                          {course.instructor} · {course.credits} credits
                        </div>
                      </div>
                      <StatusBadge
                        label={isEnrolled ? 'Enrolled' : `Sem ${course.semester}`}
                        tone={isEnrolled ? 'success' : 'neutral'}
                      />
                    </div>
                  );
                })}
              </div>
            )}

            <div
              style={{
                marginTop: 18,
                padding: 12,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--brand-soft)',
                border: '1px solid var(--brand-border)',
                fontSize: 12.5,
                color: 'var(--brand)',
              }}
            >
              Portal currently tracks <strong>{enrolledCourses.length}</strong> active Fall 2026
              enrollments across all departments via React Context API.
            </div>
          </div>
        </section>
      </div>

      <StudentModal
        open={editOpen}
        initialStudent={student}
        existingStudents={students}
        onSave={(updates) => updateStudent(student.id, updates)}
        onClose={() => setEditOpen(false)}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Student Record"
        message={`Remove ${student.name} (${student.rollNo}) permanently from the student portal?`}
        confirmLabel="Delete Record"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          deleteStudent(student.id);
          navigate('/students');
        }}
      />
    </div>
  );
}
