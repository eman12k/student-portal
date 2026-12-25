# UniPulse — React Student Portal

A responsive, interactive **Education / Student Portal** built with **React**, **Vite**, **React Router v6**, and the **Context API**. Developed for *Assignment No. 3: React-Based Web Application*.

- **GitHub Repository:** https://github.com/eman12k/student-portal
- **Live Application (Vercel):** https://student-portal-two-amber.vercel.app

## Key Features

1. **Academic Dashboard (`/`)**
   - Live KPI cards showing Total Students, Average GPA, Enrolled Courses, and Saved Resources.
   - Department distribution breakdown with average GPA per program.
   - Enrolled courses schedule preview, top academic performers table, and saved reading list.
2. **Student Records (`/students`)**
   - Full CRUD: Add new students, view profiles, edit records, and delete with confirmation dialog.
   - Real-time search, department & status filter dropdowns, sortable columns (`Name`, `Roll No`, `Semester`, `GPA`).
   - Toggle between **Table View** and **Card Grid View**, plus one-click **CSV export**.
   - Form validation for required fields, email format, unique roll number, semester range (`1–8`), and GPA (`0.00–4.00`).
3. **Student Profile Detail (`/students/:id`)**
   - Dynamic route displaying full academic standing, contact info, advisor notes, and aligned department courses.
4. **Course Explorer (`/courses`)**
   - Browse 12 structured courses across 6 departments (Core & Electives).
   - Search and filter by department, type, or enrolled status.
   - Enroll / Drop actions synced globally via Context API with an 18-credit-hour semester cap.
5. **Academic Library (`/library`)**
   - Live textbook & resource discovery powered by the **Open Library Search API** (`useEffect` + `AbortController`).
   - Quick subject topic chips, loading shimmer skeletons, error banner with retry button, and resource details modal.
   - Bookmark books into a persistent **Saved Reading List** shared across pages.

All student records, course enrollments, and saved books persist automatically in `localStorage` with a one-click **Reset Demo Data** action in the sidebar.

## Public API Used

- **Open Library Search API** (HTTPS, no API key required)
  ```
  https://openlibrary.org/search.json?q={query}&limit=12&fields=key,title,author_name,first_publish_year,cover_i,subject,edition_count
  ```
  Covers are served from `https://covers.openlibrary.org/b/id/{cover_i}-M.jpg` with graceful fallback placeholders when unavailable.

## Requirements Coverage

| Category | Demonstrated Concepts & Locations |
| :--- | :--- |
| **JavaScript** | Named functions, arrow functions, arrays & objects, `map()`, `filter()`, `find()`, destructuring, and spread operator in `src/utils/academicHelpers.js`, `src/context/PortalContext.jsx`, and page components. |
| **React** | JSX, reusable components (`src/components/*`), props, `useState`, lists with stable `key`s, and conditional rendering (loading, error, empty states, modals, badges). |
| **User Interaction** | Controlled Add/Edit student form with live validation, search/filter/sort controls, table/grid view switcher, course enroll/drop toggles, toast notifications, and confirmation dialogs. |
| **API Integration** | `useEffect` fetch with `AbortController`, loading skeletons, HTTP/network error handling with retry button in `src/pages/LibraryPage.jsx`. |
| **Navigation & Shared Data** | React Router v6 (`/` , `/students`, `/students/:id`, `/courses`, `/library`) and Context API (`PortalProvider` / `usePortal`) in `src/context/PortalContext.jsx`. |
| **Responsive Design** | Custom CSS design system (`src/styles/index.css`) with CSS Grid/Flexbox, sticky sidebar, and mobile slide-over navigation drawer. |

## Project Structure

```text
student-portal/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── BookCard.jsx
│   │   ├── BookDetailModal.jsx
│   │   ├── ConfirmDialog.jsx
│   │   ├── CourseCard.jsx
│   │   ├── EmptyState.jsx
│   │   ├── ErrorBanner.jsx
│   │   ├── Layout.jsx
│   │   ├── LoadingSkeleton.jsx
│   │   ├── StatCard.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── StudentModal.jsx
│   │   └── ToastContainer.jsx
│   ├── context/
│   │   └── PortalContext.jsx
│   ├── data/
│   │   └── seedData.js
│   ├── pages/
│   │   ├── CoursesPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── LibraryPage.jsx
│   │   ├── StudentProfilePage.jsx
│   │   └── StudentsPage.jsx
│   ├── styles/
│   │   └── index.css
│   ├── utils/
│   │   └── academicHelpers.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

## Running Locally

### Prerequisites
- Node.js 18+ (tested with Node v20.9.0)
- npm 9+

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview production build locally
npm run preview
```

Open `http://localhost:5173` in your browser.

## Deployment (Vercel)

The repository includes `vercel.json` to support client-side routing (`BrowserRouter`) on direct route refreshes:

- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
