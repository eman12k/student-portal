import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DEPARTMENTS, STUDENT_STATUSES } from '../data/seedData';
import { validateStudentForm } from '../utils/academicHelpers';

const EMPTY_FORM = {
  name: '',
  rollNo: '',
  email: '',
  phone: '',
  department: 'Computer Science',
  semester: 1,
  gpa: '',
  status: 'Active',
  advisor: '',
  notes: '',
};

export function StudentModal({ open, initialStudent = null, existingStudents = [], onSave, onClose }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const isEditing = Boolean(initialStudent);

  useEffect(() => {
    if (!open) return;
    if (initialStudent) {
      setForm({
        ...EMPTY_FORM,
        ...initialStudent,
        semester: initialStudent.semester,
        gpa: initialStudent.gpa,
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, initialStudent]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateStudentForm(
      form,
      existingStudents,
      initialStudent?.id ?? null
    );

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave({
      ...form,
      name: form.name.trim(),
      rollNo: form.rollNo.trim().toUpperCase(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      advisor: form.advisor.trim() || 'Academic Advising Office',
      notes: form.notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="student-modal-title" className="modal-title">
              {isEditing ? 'Edit Student Record' : 'Add New Student'}
            </h2>
            <p className="card-subtitle">
              {isEditing
                ? `Updating profile for ${initialStudent.rollNo}`
                : 'Enter academic and contact information for enrollment.'}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close form">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="stu-name">
                  Full Name *
                </label>
                <input
                  id="stu-name"
                  name="name"
                  type="text"
                  className={`input ${errors.name ? 'has-error' : ''}`}
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g., Ayesha Khan"
                  autoFocus
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="stu-roll">
                  Roll Number *
                </label>
                <input
                  id="stu-roll"
                  name="rollNo"
                  type="text"
                  className={`input mono ${errors.rollNo ? 'has-error' : ''}`}
                  value={form.rollNo}
                  onChange={handleChange}
                  placeholder="e.g., CS-2026-014"
                />
                {errors.rollNo && <span className="form-error">{errors.rollNo}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="stu-email">
                  Academic Email *
                </label>
                <input
                  id="stu-email"
                  name="email"
                  type="email"
                  className={`input ${errors.email ? 'has-error' : ''}`}
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@unipulse.edu.pk"
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="stu-phone">
                  Phone Number
                </label>
                <input
                  id="stu-phone"
                  name="phone"
                  type="tel"
                  className="input"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+92 300 0000000"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="stu-dept">
                  Department *
                </label>
                <select
                  id="stu-dept"
                  name="department"
                  className={`select ${errors.department ? 'has-error' : ''}`}
                  value={form.department}
                  onChange={handleChange}
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {errors.department && <span className="form-error">{errors.department}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="stu-status">
                  Academic Status
                </label>
                <select
                  id="stu-status"
                  name="status"
                  className="select"
                  value={form.status}
                  onChange={handleChange}
                >
                  {STUDENT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="stu-semester">
                  Semester (1–8) *
                </label>
                <input
                  id="stu-semester"
                  name="semester"
                  type="number"
                  min="1"
                  max="8"
                  className={`input mono ${errors.semester ? 'has-error' : ''}`}
                  value={form.semester}
                  onChange={handleChange}
                />
                {errors.semester && <span className="form-error">{errors.semester}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="stu-gpa">
                  Cumulative GPA (0.00–4.00) *
                </label>
                <input
                  id="stu-gpa"
                  name="gpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  className={`input mono ${errors.gpa ? 'has-error' : ''}`}
                  value={form.gpa}
                  onChange={handleChange}
                  placeholder="3.65"
                />
                {errors.gpa && <span className="form-error">{errors.gpa}</span>}
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="stu-advisor">
                  Faculty Advisor
                </label>
                <input
                  id="stu-advisor"
                  name="advisor"
                  type="text"
                  className="input"
                  value={form.advisor}
                  onChange={handleChange}
                  placeholder="e.g., Dr. Kamran Siddiqui"
                />
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="stu-notes">
                  Academic Notes
                </label>
                <textarea
                  id="stu-notes"
                  name="notes"
                  rows={3}
                  className="textarea"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Honors, research interests, mentoring notes, or capstone details..."
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
