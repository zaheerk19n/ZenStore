# ZenStore Frontend

An enterprise-grade, high-performance web dashboard for the **ZenStore Document Management System**, built with **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, **Redux Toolkit**, and **React Router DOM v7**.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Application Architecture & Directory Structure](#application-architecture--directory-structure)
- [Environment Variables](#environment-variables)
- [Setup and Installation Instructions](#setup-and-installation-instructions)
- [State Management & API Integration Architecture](#state-management--api-integration-architecture)
- [Routing & Route Protection](#routing--route-protection)
- [Design System & Aesthetics](#design-system--aesthetics)
- [Frontend Development Roadmap](#frontend-development-roadmap)

---

## Project Overview

ZenStore Frontend is the client application for the ZenStore workspace. It provides a secure, intuitive, and responsive interface for users to upload, organize, search, share, version, and inspect document metadata auto-categorized by background AI workers.

The client communicates seamlessly with the **Spring Boot 3.3 Backend API** via REST endpoints, utilizing short-lived **JWT Access Tokens** for request authorization and **HTTP-only Refresh Cookies** for automatic token rotation and session persistence.

---

## Key Features

1. **Dual-Token JWT Authentication & Session Restoration**
   - Interactive Sign In and Registration interface.
   - Dual-token session management: access token stored in Redux memory, refresh token stored securely in `HTTP-Only` same-site cookies.
   - Automatic background session restoration on page load via `AuthInitializer` calling `/api/auth/refresh`.

2. **Responsive Enterprise Dashboard Layout**
   - **Navbar**: Sticky header with logo, instant `Cmd + K` search trigger, AI service live indicator, file upload modal trigger, create folder modal trigger, notification badge, and profile dropdown menu.
   - **Sidebar**: Collapsible side panel featuring main document navigation (All Documents, Shared with Me, Recent Activity, Trash), custom folders list, AI-categorized tags with count badges, and real-time storage usage meter.
   - **Main Content Area**: Header action bar with grid/list view toggle, active tag filters, empty state placeholders, and document card grids.

3. **Authentication Interface & Demo Utilities**
   - Animated tab toggle between Login and Account Registration modes.
   - Password strength evaluation meter with color-coded feedback (Weak, Fair, Good, Strong).
   - One-click **Quick Fill Demo Data** utility for rapid testing and demonstrations.
   - Feature showcase panel highlighting backend integration capabilities.

4. **Guarded Navigation & Protected Routes**
   - React Router DOM v7 integration with `ProtectedRoute` wrapper.
   - Prevents unauthorized route access while authentication is pending or unauthenticated.
   - Graceful fallback for non-existent pages with custom 404 page.

5. **Multi-View Workspace & Search Capabilities**
   - Instant client-side search filtering by document title, category, or file type.
   - Seamless switching between **Grid View** and **List View**.
   - Modular modal dialogs for folder creation and document uploads.

---

## Technology Stack

- **Core Framework**: React 19 (`react` ^19.2.8, `react-dom` ^19.2.8)
- **Language**: TypeScript (`typescript` ~6.0.2)
- **Build Tool & HMR**: Vite 8 (`vite` ^8.3.0) with `@vitejs/plugin-react`
- **Styling & Icons**: Tailwind CSS v4 (`tailwindcss` ^4.3.3, `@tailwindcss/vite` ^4.3.3), Lucide React (`lucide-react` ^1.47.0)
- **State Management**: Redux Toolkit (`@reduxjs/toolkit` ^2.12.0, `react-redux` ^9.3.0)
- **Routing**: React Router DOM (`react-router-dom` ^7.18.4)
- **HTTP Client**: Axios (`axios` ^1.20.0)
- **Linting & Quality**: ESLint (`eslint` ^10.10.0), TypeScript ESLint (`typescript-eslint` ^8.69.0)

---

## Application Architecture & Directory Structure

The project follows a modular, feature-based architecture with clean separation of UI components, state management, routes, and API services:

```
frontend/
├── public/
│   └── zenstore-logo-removebg-preview.png     # Brand asset logo
├── src/
│   ├── assets/                                # Static images & graphic assets
│   ├── components/
│   │   ├── auth/
│   │   │   └── AuthInitializer.tsx           # Silent refresh trigger component
│   │   └── layout/
│   │       ├── MainLayout.tsx                # Master page shell container
│   │       ├── Navbar.tsx                    # Top navigation bar
│   │       └── Sidebar.tsx                   # Collapsible sidebar & storage meter
│   ├── pages/
│   │   ├── Dashboard.tsx                     # Main document workspace page
│   │   ├── Login.tsx                         # Authentication & registration page
│   │   └── NotFound.tsx                      # Custom 404 error page
│   ├── redux/
│   │   ├── features/
│   │   │   └── auth/
│   │   │       ├── authApi.ts                # Axios HTTP calls for auth endpoints
│   │   │       ├── authSelectors.ts          # Redux state selector functions
│   │   │       ├── authSlice.ts              # Redux slice & async thunks (login, register, refresh)
│   │   │       └── authTypes.ts              # TypeScript interfaces for auth state
│   │   ├── hooks.ts                          # Typed Redux dispatch & selector hooks
│   │   └── store.ts                          # Redux store configuration
│   ├── routes/
│   │   ├── ProtectedRoute.tsx                # Guard wrapper for authenticated routes
│   │   └── router.tsx                        # Browser router definitions
│   ├── services/
│   │   └── api.ts                            # Pre-configured Axios instance
│   ├── App.css
│   ├── App.tsx
│   ├── index.css                             # Global styles & Tailwind imports
│   └── main.tsx                              # Application entry point with Provider
├── .env                                      # Environment variables
├── index.html                                # HTML document template
├── package.json                              # Dependencies and build scripts
├── tsconfig.json                             # TypeScript compiler configuration
├── vite.config.ts                            # Vite configuration with Tailwind plugin
├── TASKS.md                                  # Detailed phase-wise development roadmap
└── README.md                                 # Project documentation
```

---

## Environment Variables

Configured via `.env` in the root of the `frontend` directory:

| Environment Variable | Description | Default Value | Required |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Base URL of the Spring Boot Backend API | `http://localhost:8080` | **Yes** |

---

## Setup and Installation Instructions

### Prerequisites

- **Node.js**: `v18.0.0` or later
- **npm**: `v9.0.0` or later
- Running **ZenStore Spring Boot Backend** on `http://localhost:8080`

### Step-by-Step Setup

1. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install project dependencies**:
   ```bash
   npm install
   ```

3. **Verify Environment Configuration**:
   Ensure `.env` contains the backend URL:
   ```env
   VITE_API_BASE_URL=http://localhost:8080
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   The development app will be available at `http://localhost:5173`.

5. **Build for Production**:
   ```bash
   npm run build
   ```
   Compiles TypeScript and creates optimized assets in the `dist` folder.

6. **Preview Production Build**:
   ```bash
   npm run preview
   ```

7. **Run Linter**:
   ```bash
   npm run lint
   ```

---

## State Management & API Integration Architecture

The application uses **Redux Toolkit** for predictable, centralized state management:

```
+-------------------+        Async Thunk        +-------------------+
|  React Component  |  --------------------->  |    Redux Slice    |
|   (e.g., Login)   |                          |    (authSlice)    |
+-------------------+                          +---------+---------+
          ^                                              |
          | Selectors                                    | API Call
          | (authSelectors)                              v
+-------------------+                          +-------------------+
|   Redux Store     |  <---------------------  |     authApi /     |
|   (RootState)     |     Updates State        |    Axios Client   |
+-------------------+                          +-------------------+
```

### Axios Configuration (`src/services/api.ts`)
The shared Axios client is instantiated with:
- `baseURL`: Loaded dynamically from `VITE_API_BASE_URL`.
- `withCredentials: true`: Ensures HTTP-Only `refresh_token` cookies are transmitted automatically on cross-origin requests.

---

## Routing & Route Protection

Routing is managed via **React Router DOM v7** inside `src/routes/router.tsx`:

```
/login                 --> Public Auth Page (Login.tsx)
/                      --> Protected Main Layout (MainLayout.tsx)
  └── /dashboard       --> Dashboard Page (Dashboard.tsx)
*                      --> Catch-all 404 Page (NotFound.tsx)
```

- **`ProtectedRoute`**: Evaluates `selectAuthInitialized` and `selectIsAuthenticated`. Displays a loading state while session restoration completes, then renders the child layout or redirects unauthenticated visitors to `/login`.
- **`AuthInitializer`**: Mounted at the root component level, executing `initializeAuth()` on startup to attempt silent session restoration via HTTP-Only cookies.

---

## Design System & Aesthetics

ZenStore Frontend incorporates a modern visual aesthetic:
- **Typography**: Paired serif (`Cormorant Garamond`) and sans-serif (`Inter`) fonts.
- **Palette**: Deep teal (`#008080`), slate neutrals (`#0F172A`, `#F8FAFC`), and subtle status colors (emerald green, rose red, cyan blue).
- **Micro-Interactions**: Hover scaling, smooth sidebar collapse animations, glowing pulse indicators for active AI worker status, and animated toast popups.

---

## Frontend Development Roadmap

For the comprehensive task breakdown and phase-by-phase implementation plan (including backend document API integrations, versioning UI, sharing modals, and file previewers), see [TASKS.md](file:///d:/CODE/ZenStore/frontend/TASKS.md).
