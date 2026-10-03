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
- [Build & Verification Status](#build--verification-status)
- [Frontend Development Roadmap](#frontend-development-roadmap)

---

## Project Overview

ZenStore Frontend is the client application for the ZenStore workspace. It provides a secure, intuitive, and responsive interface for users to upload, organize, search, share, version, and inspect document metadata auto-categorized by background AI workers.

The client communicates seamlessly with the **Spring Boot 3.3 Backend API** via REST endpoints, utilizing short-lived **JWT Access Tokens** for request authorization and **HTTP-only Refresh Cookies** for automatic token rotation and session persistence.

---

## Key Features

1. **Dual-Token JWT Authentication & Automatic Refresh Interceptor**
   - Interactive Sign In and Registration interface with password strength evaluation.
   - Dual-token session management: access token stored in Redux memory, refresh token stored securely in `HTTP-Only` same-site cookies.
   - Automatic background session restoration on page load via `AuthInitializer` calling `/api/auth/refresh`.
   - **Axios Security Interceptors**: Outgoing requests automatically inject `Authorization: Bearer <accessToken>`, while `401 Unauthorized` responses trigger a background token refresh loop before retrying failed requests.

2. **Hierarchical Folder Management & Nested Tree Sidebar**
   - Full nested folder creation, dynamic loading via `GET /api/folders`, renaming (`PATCH`), moving (`POST /move`), and deletion (`DELETE`).
   - Clickable breadcrumb path generation (`FolderBreadcrumb.tsx`) calling `GET /api/folders/{id}/path`.
   - Double-click folder navigation with visual folder cards and context actions.
   - **Nested Folder Tree in Sidebar**: Recursive `SidebarFolderTree` component with on-demand subfolder loading, expand/collapse chevron toggles, visual indentation guides, auto-expand via breadcrumb ancestry, and automatic sub-tree refresh after folder mutations.

3. **Core Document Operations, Search & AI Categories**
   - Drag-and-drop file upload modal (`UploadDocumentModal.tsx`) supporting target folder assignment and multipart `FormData` submission (`POST /api/documents`).
   - Real-time search (`Cmd + K` search trigger) integrated with backend search API (`GET /api/documents/search`).
   - Dynamic category filtering in sidebar using backend aggregated counts (`GET /api/documents/categories`).
   - Direct file streaming and attachment downloading (`GET /api/documents/{id}/content?download=true`).
   - Context action menus (`DocumentActionMenu.tsx`) for document renaming (`PATCH`), moving (`POST /move`), version management, sharing, and permanent deletion (`DELETE`).

4. **Document Versioning & Snapshot Restoration**
   - Complete version history tracking modal (`DocumentVersionHistoryModal.tsx`) querying `/api/documents/{id}/versions`.
   - Content replacement dialog (`ReplaceDocumentModal.tsx`) allowing users to upload updated file versions (`PUT /api/documents/{id}/content`).
   - One-click historical version download and instant version snapshot restoration (`POST /api/documents/{id}/versions/{versionId}/restore`).

5. **Document Sharing & Granular Permissions**
   - `ShareDocumentModal.tsx` for granting access by email with `VIEWER` or `EDITOR` role assignment (`POST /api/documents/{id}/shares`).
   - `ManageCollaboratorsModal.tsx` for listing, updating (`PATCH`), and revoking (`DELETE`) share permissions on owned documents.
   - Redux `documentSharing` slice powering the **Shared With Me** sidebar section and dashboard view, displaying shared files with the caller's permission badge.

6. **Interactive File Previewer & AI Metadata Inspector**
   - `DocumentPreviewModal.tsx`: Inline preview modal for PDFs (iframe), images (PNG/JPG/WEBP), text/code files, and video files; with a download fallback for unsupported binary formats.
   - `AIMetadataInspector.tsx`: Slide-over drawer showing Cloudinary resource details, MIME type, file size, upload date, assigned AI category, and score-based keyword tags with confidence percentages. Includes a manual AI reprocess trigger (`POST /api/documents/{id}/reprocess`).

7. **User Profile, Admin Dashboard & Notifications**
   - `/profile` page: Displays user profile info, role badge, storage usage progress bar (`GET /api/users/me/storage`), and an account deletion flow with confirmation (`DELETE /api/users/me`).
   - `/admin` page (ADMIN-only, guarded by role): Platform-wide Cloudinary storage pool stats (`GET /api/admin/storage-stats`) with per-user breakdown, total usage, file count, and averages.
   - **Notifications System**: Redux `notifications` slice with `GET /api/notifications`, unread badge in Navbar, mark-as-read (`PATCH /api/notifications/{id}/read`), and mark-all-read (`POST /api/notifications/read-all`).

8. **Responsive Enterprise Dashboard Layout**
   - **Navbar**: Sticky header with brand logo, instant `Cmd + K` search trigger, AI service status pulse indicator, file upload modal trigger, notification badge with unread count, and user dropdown menu.
   - **Sidebar**: Collapsible side panel featuring main navigation (All Documents, Shared with Me, Recent Activity, Trash, Admin Platform Pool), nested recursive folder tree with expand/collapse, AI-categorized tag filter badges, and storage usage meter.
   - **Main Workspace**: View mode switchers (Grid vs List View), active folder breadcrumbs, empty state banners, folder grid cards, and document card grids.

9. **Toast Notifications & Guarded Navigation**
   - Global toast notification manager (`ToastContainer.tsx` + Redux `toastSlice` / `showToast` action) providing immediate status popups for file/folder operations and error alerts.
   - React Router DOM v7 integration with `ProtectedRoute` wrapper preventing unauthorized route access.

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
│   │   ├── documents/
│   │   │   ├── AIMetadataInspector.tsx       # Slide-over AI keyword & metadata drawer
│   │   │   ├── DocumentActionMenu.tsx        # Document context menu (download, rename, replace, share, version history, delete)
│   │   │   ├── DocumentPreviewModal.tsx      # Inline file previewer (PDF, image, text, video)
│   │   │   ├── DocumentVersionHistoryModal.tsx # Version history snapshot listing & rollback modal
│   │   │   ├── ManageCollaboratorsModal.tsx  # Modal for editing/revoking document shares
│   │   │   ├── MoveDocumentModal.tsx         # Modal for moving document to target folder
│   │   │   ├── RenameDocumentModal.tsx       # Modal for renaming document
│   │   │   ├── ReplaceDocumentModal.tsx      # Modal for uploading updated file version
│   │   │   ├── ShareDocumentModal.tsx        # Modal for granting share access by email
│   │   │   └── UploadDocumentModal.tsx       # Multipart file drag-and-drop upload modal
│   │   ├── folders/
│   │   │   ├── CreateFolderModal.tsx         # Folder creation dialog
│   │   │   ├── DeleteFolderModal.tsx         # Folder deletion confirmation modal
│   │   │   ├── FolderBreadcrumb.tsx          # Dynamic breadcrumb path trail navigation
│   │   │   ├── FolderCard.tsx                # Interactive folder card component
│   │   │   ├── MoveFolderModal.tsx           # Target folder selection & relocation modal
│   │   │   └── RenameFolderModal.tsx         # Folder rename dialog modal
│   │   ├── layout/
│   │   │   ├── MainLayout.tsx                # Master page shell container
│   │   │   ├── Navbar.tsx                    # Top navigation bar, Cmd+K search, notification badge
│   │   │   └── Sidebar.tsx                   # Collapsible sidebar, nested folder tree, storage meter
│   │   └── ui/
│   │       ├── Toast.tsx                     # Individual toast alert pill UI
│   │       ├── ToastContainer.tsx            # Floating toast notifications overlay
│   │       └── toastTypes.ts                 # Toast state TypeScript interfaces
│   ├── pages/
│   │   ├── AdminDashboard.tsx                # ADMIN-only platform storage stats page
│   │   ├── Dashboard.tsx                     # Workspace view for documents & folders
│   │   ├── Login.tsx                         # Authentication & registration page
│   │   ├── NotFound.tsx                      # Custom 404 error page
│   │   └── Profile.tsx                       # User profile, storage usage & account management
│   ├── redux/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── authApi.ts                # Axios HTTP calls for auth endpoints
│   │   │   │   ├── authSelectors.ts          # Redux auth state selectors
│   │   │   │   ├── authSlice.ts              # Redux auth slice & thunks
│   │   │   │   └── authTypes.ts              # Auth state TypeScript interfaces
│   │   │   ├── documentSharing/
│   │   │   │   ├── documentSharingApi.ts     # Axios calls for /api/documents/{id}/shares & shared-with-me
│   │   │   │   ├── documentSharingSelectors.ts # Redux document sharing state selectors
│   │   │   │   ├── documentSharingSlice.ts   # Redux sharing slice & thunks
│   │   │   │   └── documentSharingTypes.ts   # Sharing TypeScript interfaces
│   │   │   ├── documentVersions/
│   │   │   │   ├── documentVersionApi.ts     # Axios HTTP calls for /api/documents/{id}/versions
│   │   │   │   ├── documentVersionSelectors.ts # Redux document version state selectors
│   │   │   │   ├── documentVersionSlice.ts   # Redux document versions slice & thunks
│   │   │   │   └── documentVersionTypes.ts   # Version history TypeScript interfaces
│   │   │   ├── documents/
│   │   │   │   ├── documentApi.ts            # Axios HTTP calls for /api/documents
│   │   │   │   ├── documentEnums.ts          # Document status & role enums
│   │   │   │   ├── documentSelectors.ts      # Redux document state selectors
│   │   │   │   ├── documentSlice.ts          # Redux document slice & thunks
│   │   │   │   └── documentTypes.ts          # Document TypeScript interfaces
│   │   │   ├── folders/
│   │   │   │   ├── folderApi.ts              # Axios HTTP calls for /api/folders
│   │   │   │   ├── folderSelectors.ts        # Redux folder state selectors
│   │   │   │   ├── folderSlice.ts            # Redux folder slice & thunks
│   │   │   │   └── folderTypes.ts            # Folder TypeScript interfaces
│   │   │   ├── notifications/
│   │   │   │   ├── notificationApi.ts        # Axios calls for /api/notifications
│   │   │   │   ├── notificationSelectors.ts  # Redux notification state selectors
│   │   │   │   ├── notificationSlice.ts      # Redux notifications slice & thunks
│   │   │   │   └── notificationTypes.ts      # Notification TypeScript interfaces
│   │   │   └── toast/
│   │   │       ├── toastSelectors.ts         # Redux toast selectors
│   │   │       └── toastSlice.ts             # Redux toast slice & showToast action
│   │   ├── hooks.ts                          # Typed Redux dispatch & selector hooks
│   │   └── store.ts                          # Central Redux store configuration
│   ├── routes/
│   │   ├── ProtectedRoute.tsx                # Route guard wrapper for authenticated pages
│   │   └── router.tsx                        # Browser router definitions
│   ├── services/
│   │   ├── api.ts                            # Axios instance with request/response interceptors
│   │   └── userService.ts                    # Axios calls for /api/users/me, storage, account deletion
│   ├── App.css
│   ├── App.tsx
│   ├── index.css                             # Global styles & Tailwind imports
│   └── main.tsx                              # Application entry point with Redux Provider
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

The application uses **Redux Toolkit** for predictable, centralized state management across `auth`, `folders`, `documents`, `documentVersions`, `documentSharing`, `notifications`, and `toast`:

```
+-------------------+        Async Thunk        +-------------------+
|  React Component  |  -------------------->  |    Redux Slice    |
| (e.g. Dashboard)  |                          | (folders/docs/...) |
+-------------------+                          +---------+---------+
          ^                                              |
          | Selectors                                    | API Call
          | (folder/doc selectors)                      v
+-------------------+                          +-------------------+
|   Redux Store     |  <---------------------  |   folderApi /     |
|   (RootState)     |     Updates State        |   documentApi     |
+-------------------+                          +-------------------+
```

### Axios Security Interceptor (`src/services/api.ts`)
- `withCredentials: true`: Ensures HTTP-Only `refresh_token` cookies are transmitted automatically on cross-origin requests.
- **Request Interceptor**: Reads `accessToken` from Redux memory and attaches header `Authorization: Bearer <token>`.
- **Response Interceptor**: Intercepts `401 Unauthorized` responses, invokes `POST /api/auth/refresh` (queuing simultaneous requests with a single promise), updates Redux state, and retries original requests seamless to the caller.

---

## Routing & Route Protection

Routing is managed via **React Router DOM v7** inside `src/routes/router.tsx`:

```
/login                 --> Public Auth Page (Login.tsx)
/                      --> Protected Main Layout (MainLayout.tsx)
  └── /dashboard       --> Dashboard Page (Dashboard.tsx)
  └── /profile         --> User Profile Page (Profile.tsx)
/admin                 --> Admin Storage Dashboard (AdminDashboard.tsx, ADMIN-only)
*                      --> Catch-all 404 Page (NotFound.tsx)
```

- **`ProtectedRoute`**: Evaluates `selectAuthInitialized` and `selectIsAuthenticated`. Displays a loading state while session restoration completes, then renders the child layout or redirects unauthenticated visitors to `/login`.
- **`AuthInitializer`**: Mounted at the root component level, executing `initializeAuth()` on startup to attempt silent session restoration via HTTP-Only cookies.

---

## Design System & Aesthetics

ZenStore Frontend incorporates a modern visual aesthetic:
- **Typography**: Paired serif (`Cormorant Garamond`) and sans-serif (`Inter`) fonts.
- **Palette**: Deep teal (`#008080`), slate neutrals (`#0F172A`, `#F8FAFC`), and subtle status colors (emerald green, rose red, cyan blue).
- **Micro-Interactions**: Hover scaling, smooth sidebar collapse animations, glowing pulse indicators for active AI worker status, animated toast popups, and chevron rotation for folder tree expand/collapse.

---

## Build & Verification Status

The React frontend is **production-ready**, compiled, and verified:

- ✅ **Vite Production Build**: Successfully compiled (`npm run build`) targeting production JS/CSS assets without TypeScript or bundle errors.
- ✅ **State Management**: Redux Toolkit slices (`auth`, `folders`, `documents`, `documentVersions`, `documentSharing`, `notifications`, `toast`) verified.
- ✅ **Security Interceptor**: Axios security client (`services/api.ts`) configured with request authorization injection and silent 401 refresh loop.
- ✅ **UX Loading States**: Animated skeleton placeholders (`renderLoadingSkeletons`) and spinners active across grid and list workspace views.

---

## Frontend Development Roadmap

For the comprehensive task breakdown and phase-by-phase implementation plan, see [TASKS.md](./TASKS.md).

