import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_ENROLLED_CODES,
  DEFAULT_SAVED_BOOKS,
  INITIAL_COURSES,
  INITIAL_STUDENTS,
} from '../data/seedData';

const STORAGE_KEY = 'unipulse_portal_state_v1';
const MAX_CREDITS = 18;

const PortalContext = createContext(null);

function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.students) || !Array.isArray(parsed.enrolledCourseCodes)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function PortalProvider({ children }) {
  const persisted = useMemo(() => loadPersistedState(), []);

  const [students, setStudents] = useState(persisted?.students ?? INITIAL_STUDENTS);
  const [enrolledCourseCodes, setEnrolledCourseCodes] = useState(
    persisted?.enrolledCourseCodes ?? DEFAULT_ENROLLED_CODES
  );
  const [savedBooks, setSavedBooks] = useState(persisted?.savedBooks ?? DEFAULT_SAVED_BOOKS);
  const [toasts, setToasts] = useState([]);
  const [globalAddModalOpen, setGlobalAddModalOpen] = useState(false);

  const courses = INITIAL_COURSES;

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ students, enrolledCourseCodes, savedBooks })
      );
    } catch {
      // Ignore storage quota errors silently
    }
  }, [students, enrolledCourseCodes, savedBooks]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (message, tone = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const addStudent = useCallback(
    (studentData) => {
      const newStudent = {
        ...studentData,
        id: `stu-${Date.now()}`,
        semester: Number(studentData.semester),
        gpa: Number(Number(studentData.gpa).toFixed(2)),
        enrollmentDate: studentData.enrollmentDate || new Date().toISOString().slice(0, 10),
      };
      setStudents((prev) => [newStudent, ...prev]);
      notify(`Added ${newStudent.name} (${newStudent.rollNo}) to student records.`);
      return newStudent;
    },
    [notify]
  );

  const updateStudent = useCallback(
    (id, updates) => {
      setStudents((prev) =>
        prev.map((student) =>
          student.id === id
            ? {
                ...student,
                ...updates,
                semester: Number(updates.semester),
                gpa: Number(Number(updates.gpa).toFixed(2)),
              }
            : student
        )
      );
      notify(`Updated record for ${updates.name}.`);
    },
    [notify]
  );

  const deleteStudent = useCallback(
    (id) => {
      const target = students.find((student) => student.id === id);
      setStudents((prev) => prev.filter((student) => student.id !== id));
      if (target) {
        notify(`Removed ${target.name} (${target.rollNo}).`, 'info');
      }
    },
    [students, notify]
  );

  const totalEnrolledCredits = useMemo(
    () =>
      courses
        .filter((course) => enrolledCourseCodes.includes(course.code))
        .reduce((sum, { credits }) => sum + credits, 0),
    [courses, enrolledCourseCodes]
  );

  const toggleEnrollment = useCallback(
    (courseCode) => {
      const course = courses.find((item) => item.code === courseCode);
      if (!course) return;

      const isAlreadyEnrolled = enrolledCourseCodes.includes(courseCode);
      if (isAlreadyEnrolled) {
        setEnrolledCourseCodes((prev) => prev.filter((code) => code !== courseCode));
        notify(`Dropped ${course.code} — ${course.title}.`, 'info');
        return;
      }

      if (totalEnrolledCredits + course.credits > MAX_CREDITS) {
        notify(
          `Cannot exceed ${MAX_CREDITS} credit hours per term. Drop a course first.`,
          'warning'
        );
        return;
      }

      setEnrolledCourseCodes((prev) => [...prev, courseCode]);
      notify(`Enrolled in ${course.code} — ${course.title}.`);
    },
    [courses, enrolledCourseCodes, totalEnrolledCredits, notify]
  );

  const toggleSaveBook = useCallback(
    (book) => {
      const exists = savedBooks.find((item) => item.key === book.key);
      if (exists) {
        setSavedBooks((prev) => prev.filter((item) => item.key !== book.key));
        notify(`Removed "${book.title}" from your reading list.`, 'info');
      } else {
        setSavedBooks((prev) => [book, ...prev]);
        notify(`Saved "${book.title}" to your reading list.`);
      }
    },
    [savedBooks, notify]
  );

  const resetDemoData = useCallback(() => {
    setStudents(INITIAL_STUDENTS);
    setEnrolledCourseCodes(DEFAULT_ENROLLED_CODES);
    setSavedBooks(DEFAULT_SAVED_BOOKS);
    notify('Portal data restored to default academic records.', 'info');
  }, [notify]);

  const value = useMemo(
    () => ({
      students,
      courses,
      enrolledCourseCodes,
      totalEnrolledCredits,
      maxCredits: MAX_CREDITS,
      savedBooks,
      toasts,
      globalAddModalOpen,
      setGlobalAddModalOpen,
      addStudent,
      updateStudent,
      deleteStudent,
      toggleEnrollment,
      toggleSaveBook,
      dismissToast,
      notify,
      resetDemoData,
    }),
    [
      students,
      courses,
      enrolledCourseCodes,
      totalEnrolledCredits,
      savedBooks,
      toasts,
      globalAddModalOpen,
      addStudent,
      updateStudent,
      deleteStudent,
      toggleEnrollment,
      toggleSaveBook,
      dismissToast,
      notify,
      resetDemoData,
    ]
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used inside a PortalProvider.');
  }
  return ctx;
}
