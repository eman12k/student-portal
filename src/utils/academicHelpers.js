// Pure JavaScript academic helper utilities demonstrating named functions,
// arrow functions, array/object operations, map(), filter(), find(),
// destructuring, and spread operator.

export function getInitials(fullName = '') {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getAcademicStanding(gpa) {
  const score = Number(gpa);
  if (score >= 3.7) return { label: "Dean's List", tone: 'success' };
  if (score >= 3.2) return { label: 'Good Standing', tone: 'primary' };
  if (score >= 2.5) return { label: 'Satisfactory', tone: 'neutral' };
  return { label: 'Needs Support', tone: 'warning' };
}

export const getStatusTone = (status) => {
  switch (status) {
    case 'Active':
      return 'success';
    case 'Graduated':
      return 'primary';
    case 'On Leave':
      return 'neutral';
    case 'Probation':
      return 'warning';
    default:
      return 'neutral';
  }
};

export const calculateAverageGPA = (students = []) => {
  if (students.length === 0) return '0.00';
  const total = students.reduce((sum, { gpa }) => sum + Number(gpa || 0), 0);
  return (total / students.length).toFixed(2);
};

export const buildDepartmentStats = (students = []) => {
  const counts = {};

  students.forEach(({ department, gpa }) => {
    const existing = counts[department] || { department, count: 0, gpaSum: 0 };
    counts[department] = {
      ...existing,
      count: existing.count + 1,
      gpaSum: existing.gpaSum + Number(gpa || 0),
    };
  });

  return Object.values(counts)
    .map((entry) => ({
      ...entry,
      avgGpa: entry.count ? Number((entry.gpaSum / entry.count).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.count - a.count || b.avgGpa - a.avgGpa);
};

export function validateStudentForm(values, existingStudents = [], editingId = null) {
  const errors = {};
  const { name, rollNo, email, gpa, semester, department } = values;

  if (!name.trim() || name.trim().length < 2) {
    errors.name = 'Enter the student full name (at least 2 characters).';
  }

  if (!rollNo.trim()) {
    errors.rollNo = 'Roll number is required (e.g., CS-2026-014).';
  } else {
    const normalizedRoll = rollNo.trim().toLowerCase();
    const duplicate = existingStudents.find(
      (student) =>
        student.rollNo.toLowerCase() === normalizedRoll && student.id !== editingId
    );
    if (duplicate) {
      errors.rollNo = `Roll number ${rollNo.trim()} is already assigned to ${duplicate.name}.`;
    }
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.trim() || !emailPattern.test(email.trim())) {
    errors.email = 'Provide a valid academic email address.';
  }

  if (!department) {
    errors.department = 'Select a department.';
  }

  const semesterNum = Number(semester);
  if (!Number.isInteger(semesterNum) || semesterNum < 1 || semesterNum > 8) {
    errors.semester = 'Semester must be between 1 and 8.';
  }

  const gpaNum = Number(gpa);
  if (gpa === '' || Number.isNaN(gpaNum) || gpaNum < 0 || gpaNum > 4) {
    errors.gpa = 'GPA must be between 0.00 and 4.00.';
  }

  return errors;
}

export const formatCoverUrl = (coverId, size = 'M') =>
  coverId ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg` : null;

export const normalizeBookDoc = (doc) => {
  const {
    key,
    title = 'Untitled Resource',
    author_name = [],
    first_publish_year = null,
    cover_i = null,
    edition_count = 1,
    subject = [],
  } = doc;

  return {
    key,
    title,
    author: author_name.length > 0 ? author_name.slice(0, 2).join(', ') : 'Unknown Author',
    year: first_publish_year,
    coverId: cover_i,
    editionCount: edition_count,
    subjects: subject.slice(0, 3),
  };
};

export function exportStudentsToCSV(students = []) {
  const headers = [
    'Roll No',
    'Full Name',
    'Email',
    'Phone',
    'Department',
    'Semester',
    'GPA',
    'Status',
    'Advisor',
  ];

  const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

  const rows = students.map((s) =>
    [
      s.rollNo,
      s.name,
      s.email,
      s.phone,
      s.department,
      s.semester,
      Number(s.gpa).toFixed(2),
      s.status,
      s.advisor,
    ]
      .map(escapeCell)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'unipulse-students.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
