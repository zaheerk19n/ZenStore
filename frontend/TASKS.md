# ZenStore Frontend - Task Breakdown & Development Roadmap

This document outlines the current state of the ZenStore Frontend application and details the pending tasks, structured in chronological, phase-by-phase implementation order.

---

## Current Status Summary

| Area | Status | Details |
| :--- | :---: | :--- |
| **Project Setup & Build Tooling** | ✅ Completed | Vite 8, React 19, TypeScript, Tailwind CSS v4 |
| **Authentication & Session Security** | ✅ Completed | Redux Toolkit Auth Slice, JWT memory storage, Cookie refresh session restoration, Login/Register UI with password strength evaluation |
| **API Infrastructure & Interceptors** | ✅ Completed | Axios client (`api.ts`), request header injection, automatic 401 interception & token refresh loop |
| **Routing & Protection** | ✅ Completed | React Router DOM v7, `ProtectedRoute`, `AuthInitializer`, `NotFound` 404 page |
| **UI Shell & Layout System** | ✅ Completed | Responsive `Navbar`, collapsible `Sidebar`, `MainLayout` container, Toast notifications system |
| **Folder Management Engine** | ✅ Completed | Redux folder slice, `/api/folders` services, breadcrumbs, folder cards, Create, Rename, Move, Delete modals |
| **Nested Folder Tree in Sidebar** | ✅ Completed | Recursive `SidebarFolderTree` component with on-demand subfolder loading, expand/collapse, auto-expand via breadcrumb path |
| **Core Document Management** | ✅ Completed | Redux document slice, `/api/documents` API services, document listing, multi-part file uploads, streaming/download, Rename, Move, Delete modals |
| **Document Search & Filtering** | ✅ Completed | Backend query endpoint (`/api/documents/search`), category aggregation (`/api/documents/categories`), and search UI integrated |
| **Document Versioning UI** | ✅ Completed | Redux `documentVersions` slice, version history modal, file replacement (`PUT`), and snapshot restoration (`POST /restore`) |
| **Document Sharing & Collaboration UI** | ✅ Completed | `ShareDocumentModal`, `ManageCollaboratorsModal`, Redux `documentSharing` slice, Shared With Me section wired to API |
| **File Previewer Modal** | ✅ Completed | `DocumentPreviewModal.tsx` with inline PDF, image, text, video viewers and download fallback |
| **AI Metadata & Keyword Inspector** | ✅ Completed | `AIMetadataInspector.tsx` slide-over drawer showing category, keywords with confidence scores, AI reprocess trigger |
| **User Profile Page** | ✅ Completed | `/profile` page with user info, role badge, storage usage bar, and account deletion |
| **Admin Dashboard** | ✅ Completed | `/admin` page (ADMIN-only) showing platform-wide storage pool stats |
| **Notifications System** | ✅ Completed | Redux `notifications` slice, `notificationApi.ts`, notification badge in Navbar, mark-as-read and mark-all-read |
| **UX Polish & Skeleton Loaders** | 🔄 In Progress | Some loaders present; full skeleton coverage, error boundaries, and mobile responsiveness pending |

---

## Detailed Task Roadmap (Phase-Wise Order)

```
+-------------------------------------------------------------------------------+
| PHASE 1: API Infrastructure & Axios Security Interceptors                     | ✅ COMPLETED
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 2: Folder Management State & Navigation Engine                          | ✅ COMPLETED
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 3: Document Management & Core Storage Integration                       | ✅ COMPLETED
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 4: Document Versioning & Snapshot Restoration                           | ✅ COMPLETED
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 5: Sharing, Granular Access Control & Collaborative Workspace          | ✅ COMPLETED
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 6: Interactive File Viewer & AI Metadata Inspector UI                  | ✅ COMPLETED
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 7: User Profile, Admin Dashboard, Notifications & UX Refinement        | 🔄 IN PROGRESS
+-------------------------------------------------------------------------------+
```

---

### Phase 1: API Infrastructure & Axios Interceptors

> **Goal**: Establish automated JWT access token attachment and silent session refresh handling across all frontend HTTP requests.

- [x] **Task 1.1: Axios Request Interceptor**
  - Intercept outgoing HTTP requests in `src/services/api.ts`.
  - Automatically attach `Authorization: Bearer <accessToken>` header from Redux `auth` store when present.

- [x] **Task 1.2: Axios Response Interceptor & Token Refresh Loop**
  - Catch `401 Unauthorized` responses on protected endpoints.
  - Automatically invoke `/api/auth/refresh` to obtain a new access token via HTTP-Only refresh cookie.
  - Retry the original failed request seamlessly upon token rotation.
  - Handle refresh failures by clearing auth state and redirecting user to `/login`.

---

### Phase 2: Folder Management State & Navigation Engine

> **Goal**: Enable dynamic creation, browsing, renaming, moving, and deletion of multi-level folder hierarchies connected to `/api/folders`.

- [x] **Task 2.1: Redux Folder Slice & API Services**
  - Created `src/redux/features/folders/folderApi.ts` for Spring Boot `/api/folders` endpoints.
  - Created `src/redux/features/folders/folderSlice.ts` to manage active folder path, subfolder list, loading, and error states.

- [x] **Task 2.2: Folder Creation & Listing**
  - Wired up the Create Folder modal in `MainLayout.tsx` to `POST /api/folders`.
  - Fetch subfolders dynamically via `GET /api/folders?parentId=<folderId>` (or root folders when `parentId` is omitted).
  - Populated `Sidebar.tsx` and main dashboard workspace with actual user folders.

- [x] **Task 2.3: Folder Navigation & Breadcrumb Path**
  - Integrated `GET /api/folders/{id}/path` to display clickable breadcrumb trails (`Root / Work Projects / Q3 Reports`).
  - Supported double-click folder navigation in the main document view.

- [x] **Task 2.4: Folder Actions (Rename, Move, Delete)**
  - Implemented folder context menu / modal actions for renaming (`PATCH /api/folders/{id}`).
  - Implemented folder relocation dialog (`POST /api/folders/{id}/move`).
  - Implemented deletion safety checks (`DELETE /api/folders/{id}`).

- [x] **Task 2.5: Nested Folder Tree in Sidebar**
  - Built recursive `SidebarFolderTree` component with indented nesting (border-l visual guides).
  - On-demand subfolder loading via `GET /api/folders?parentId=...` with spinner feedback.
  - Expand/collapse chevron toggles per folder row.
  - Auto-expands ancestor folders when navigating via breadcrumb path.
  - Auto-refreshes open sub-trees after Create, Rename, Move, Delete folder actions.

---

### Phase 3: Document Management & Core Storage Integration

> **Goal**: Replace mock documents with real backend operations for uploading, searching, listing, downloading, moving, renaming, and deleting files.

- [x] **Task 3.1: Redux Document Slice & API Services**
  - Created `src/redux/features/documents/documentApi.ts` wrapping `/api/documents` endpoints.
  - Created `src/redux/features/documents/documentSlice.ts` for managing document lists, pagination, active search queries, active category filters, and file operation loading states.

- [x] **Task 3.2: File Upload Modal with Multi-part Form**
  - Wired up the Upload Modal in `MainLayout.tsx` with drag-and-drop file support.
  - Allow selecting target folder context before uploading.
  - Add real-time upload progress indicators and payload size validation (max 10MB limit).
  - Trigger `POST /api/documents` multipart upload.

- [x] **Task 3.3: Dynamic Document List & Dashboard Integration**
  - Connected `Dashboard.tsx` to `GET /api/documents` with folder filtering.
  - Render status indicators for AI parsing lifecycle (`PROCESSING` ⏳, `READY` ✅, `FAILED` ❌).

- [x] **Task 3.4: Real-time Search & Scope Filtering API**
  - Connected top `Navbar.tsx` search input (`Cmd + K`) to `GET /api/documents/search`.
  - Supported scope selection tabs (`ALL`, `OWNED`, `SHARED`).

- [x] **Task 3.5: AI Category Aggregation in Sidebar API**
  - Connected `Sidebar.tsx` AI Categories section to `GET /api/documents/categories`.
  - Display real counts per category (Invoices, Resumes, Legal, Academic, etc.) and support one-click category filtering.

- [x] **Task 3.6: File Operations (Download, Rename, Move, Delete)**
  - Implemented file download action calling `GET /api/documents/{id}/content?download=true`.
  - Implemented document rename modal (`PATCH /api/documents/{id}`).
  - Implemented document move to folder (`POST /api/documents/{id}/move`).
  - Implemented permanent file deletion (`DELETE /api/documents/{id}`).

---

### Phase 4: Document Versioning & Snapshot Restoration

> **Goal**: Provide historical version tracking, previewing, and one-click version rollback.

- [x] **Task 4.1: Redux Versioning Slice & API Services**
  - Created `src/redux/features/documentVersions/documentVersionApi.ts` wrapping `/api/documents/{id}/versions` endpoints.
  - Created `src/redux/features/documentVersions/documentVersionSlice.ts` and selectors to manage version history state.

- [x] **Task 4.2: Document Content Replacement UI**
  - Built `ReplaceDocumentModal.tsx` for uploading a new version of an existing document (`PUT /api/documents/{id}/content`).

- [x] **Task 4.3: Version History Drawer / Modal**
  - Built `DocumentVersionHistoryModal.tsx` showing list of past versions (version number, file size, creation timestamp).
  - Enabled historical version download (`GET /api/documents/{id}/versions/{versionId}/content`).
  - Enabled one-click version restoration (`POST /api/documents/{id}/versions/{versionId}/restore`).

---

### Phase 5: Sharing, Granular Access Control & Collaborative Workspace

> **Goal**: Enable document owners to manage permissions (`VIEWER` / `EDITOR`) by user email and shared user collaboration views.

- [x] **Task 5.1: Share Document Modal**
  - Built `ShareDocumentModal.tsx` displaying current active share permissions (`GET /api/documents/{id}/shares`).
  - Allows adding new user shares by email address with role pickers (`VIEWER` or `EDITOR`) via `POST /api/documents/{id}/shares`.

- [x] **Task 5.2: Manage Collaborators Modal**
  - Built `ManageCollaboratorsModal.tsx` for modifying existing shared roles (`PATCH`) and revoking share access (`DELETE`).

- [x] **Task 5.3: Redux Document Sharing Slice & API Services**
  - Created `src/redux/features/documentSharing/documentSharingApi.ts` wrapping sharing endpoints.
  - Created `src/redux/features/documentSharing/documentSharingSlice.ts` managing shares list, shared-with-me list, and loading state.

- [x] **Task 5.4: Shared With Me Section**
  - Connected `Sidebar.tsx` "Shared with Me" nav item to `GET /api/documents/shared-with-me` via Redux slice.
  - Dashboard renders shared file list with owner info and caller's permission badge.

---

### Phase 6: Interactive File Viewer & AI Metadata Inspector UI

> **Goal**: Deliver a high-end preview experience and deep visibility into AI-extracted keywords and confidence scores.

- [x] **Task 6.1: Document Previewer Modal**
  - Built `DocumentPreviewModal.tsx` supporting inline viewing for PDFs (iframe), images (PNG/JPG/WEBP), text/code files, and videos.
  - Provides fallback download prompt for unsupported binary files.

- [x] **Task 6.2: AI Metadata & Keyword Inspector Drawer**
  - Built `AIMetadataInspector.tsx` slide-over drawer showing document metadata: Cloudinary resource info, mime type, size, upload date, and assigned category.
  - Displays AI-extracted keyword tags with confidence percentage scores (`e.g. balance sheet: 95%`).
  - Includes manual AI re-process trigger (`POST /api/documents/{id}/reprocess`).

---

### Phase 7: User Profile, Admin Dashboard, Notifications & UX Refinement

> **Goal**: Complete secondary user views, admin controls, real-time notifications, design polish, error handling, and production readiness.

- [x] **Task 7.1: User Profile & Storage Overview Page**
  - Built `/profile` page (`Profile.tsx`) displaying logged-in user info, role badge (`USER` / `ADMIN`), and storage usage bar calling `GET /api/users/me/storage`.
  - Includes account deletion flow (`DELETE /api/users/me`) with confirmation modal and full state teardown.

- [x] **Task 7.2: Admin Platform Storage Dashboard**
  - Built `/admin` page (`AdminDashboard.tsx`) accessible to `ADMIN` role only.
  - Displays platform-wide Cloudinary storage pool stats (`GET /api/admin/storage-stats`): total usage, per-user breakdown, file count, average file size.
  - Sidebar shows "Admin Platform Pool" entry for admin users.

- [x] **Task 7.3: Notifications System**
  - Created `src/redux/features/notifications/` slice, selectors, API calls wrapping `/api/notifications`.
  - Navbar displays unread notification count badge and notification dropdown.
  - Supports `PATCH /api/notifications/{id}/read` and `POST /api/notifications/read-all`.

- [x] **Task 7.4: Skeleton Loaders & Loading States** ✅
  - Implemented `renderLoadingSkeletons` in `Dashboard.tsx` for animated card grid and list row loading states during document/folder API fetches.
  - Spinner placeholders added across modal actions and sidebar folder tree loading operations.

- [ ] **Task 7.5: React Error Boundaries**
  - Implement React Error Boundaries around Dashboard, Sidebar, and modal sections to prevent unexpected full-page crashes.

- [ ] **Task 7.6: Full Responsive Layout Audit**
  - Conduct full responsive layout testing on mobile (375px), tablet (768px), and desktop (1280px+) viewports.
  - Fix sidebar overlap on mobile, collapse navbar to hamburger menu on small screens.

---

## Phase Execution Dependencies Matrix

| Phase | Depends On | Unlocks | Status |
| :--- | :--- | :--- | :---: |
| **Phase 1: API Infrastructure** | Pre-requisite | All subsequent API phases | ✅ Completed |
| **Phase 2: Folder Management** | Phase 1 | Folder-based file organization in Phase 3 | ✅ Completed |
| **Phase 3: Document Management** | Phase 1, Phase 2 | Versioning (Phase 4), Sharing (Phase 5), Viewer (Phase 6) | ✅ Completed |
| **Phase 4: Document Versioning** | Phase 3 | Version rollback capabilities | ✅ Completed |
| **Phase 5: Document Sharing** | Phase 3 | Multi-user collaboration & shared view | ✅ Completed |
| **Phase 6: File Preview & AI Inspection** | Phase 3 | High-fidelity file viewing | ✅ Completed |
| **Phase 7: Profile, Admin & UX Polish** | Phases 1–6 | Production readiness | 🔄 In Progress |
