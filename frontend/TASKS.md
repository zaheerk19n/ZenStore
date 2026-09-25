# ZenStore Frontend - Task Breakdown & Development Roadmap

This document outlines the current state of the ZenStore Frontend application and details the pending tasks, structured in chronological, phase-by-phase implementation order.

---

## Current Status Summary

| Area | Status | Details |
| :--- | :---: | :--- |
| **Project Setup & Build Tooling** | ✅ Completed | Vite 8, React 19, TypeScript, Tailwind CSS v4 |
| **Authentication & State Management** | ✅ Completed | Redux Toolkit Auth Slice, JWT token storage, Cookie refresh session restoration, Login/Register pages |
| **Routing & Protection** | ✅ Completed | React Router DOM v7, `ProtectedRoute`, `AuthInitializer`, `NotFound` 404 page |
| **UI Shell & Layout System** | ✅ Completed | Responsive `Navbar`, collapsible `Sidebar`, `MainLayout` container with View mode switchers |
| **Dashboard Page UI** | 🟡 Partial | UI layout completed using mock document data; needs real Spring Boot API connections |
| **Folder Management** | 🟡 UI Mockup | Create folder modal UI built; needs API integration & state management |
| **File Upload System** | 🟡 UI Mockup | Upload modal UI built; missing multi-part file submit handler & progress tracking |
| **Document Search & Filtering** | 🟡 Client-Only | Client-side filter on static mock data; missing backend search query integration |
| **Document Versioning UI** | ❌ Pending | Version history modal/drawer not created |
| **Document Sharing & Collaboration UI** | ❌ Pending | Share management modal & "Shared With Me" API connection pending |
| **File Previewer & AI Metadata Inspector**| ❌ Pending | Document viewer & AI keyword inspector pending |

---

## Detailed Task Roadmap (Phase-Wise Order)

```
+-------------------------------------------------------------------------------+
| PHASE 1: API Infrastructure & Axios Security Interceptors                    |
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 2: Folder Management State & Navigation Engine                          |
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 3: Document Management & Core Storage Integration                       |
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 4: Document Versioning & Snapshot Restoration                           |
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 5: Sharing, Granular Access Control & Collaborative Workspace          |
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 6: Interactive File Viewer & AI Metadata Inspector UI                  |
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 7: User Profile, Settings, & UX Refinement                             |
+-------------------------------------------------------------------------------+
```

---

### Phase 1: API Infrastructure & Axios Interceptors

> **Goal**: Establish automated JWT access token attachment and silent session refresh handling across all frontend HTTP requests.

- [ ] **Task 1.1: Axios Request Interceptor**
  - Intercept outgoing HTTP requests in `src/services/api.ts`.
  - Automatically attach `Authorization: Bearer <accessToken>` header from Redux `auth` store when present.

- [ ] **Task 1.2: Axios Response Interceptor & Token Refresh Loop**
  - Catch `401 Unauthorized` responses on protected endpoints.
  - Automatically invoke `/api/auth/refresh` to obtain a new access token via HTTP-Only refresh cookie.
  - Retry the original failed request seamlessly upon token rotation.
  - Handle refresh failures by clearing auth state and redirecting user to `/login`.

---

### Phase 2: Folder Management State & Navigation Engine

> **Goal**: Enable dynamic creation, browsing, renaming, moving, and deletion of multi-level folder hierarchies connected to `/api/folders`.

- [ ] **Task 2.1: Redux Folder Slice & API Services**
  - Create `src/redux/features/folders/folderApi.ts` for Spring Boot `/api/folders` endpoints.
  - Create `src/redux/features/folders/folderSlice.ts` to manage active folder path, subfolder list, loading, and error states.

- [ ] **Task 2.2: Folder Creation & Listing**
  - Wire up the Create Folder modal in `MainLayout.tsx` to `POST /api/folders`.
  - Fetch subfolders dynamically via `GET /api/folders?parentId=<folderId>` (or root folders when `parentId` is omitted).
  - Populate the `Sidebar.tsx` and main dashboard workspace with actual user folders.

- [ ] **Task 2.3: Folder Navigation & Breadcrumb Path**
  - Integrate `GET /api/folders/{id}/path` to display clickable breadcrumb trails (`Root / Work Projects / Q3 Reports`).
  - Support double-click folder navigation in the main document view.

- [ ] **Task 2.4: Folder Actions (Rename, Move, Delete)**
  - Implement folder context menu / modal actions for renaming (`PATCH /api/folders/{id}`).
  - Implement folder relocation dialog (`POST /api/folders/{id}/move`).
  - Implement deletion safety checks (`DELETE /api/folders/{id}`).

---

### Phase 3: Document Management & Core Storage Integration

> **Goal**: Replace mock documents with real backend operations for uploading, searching, listing, downloading, moving, renaming, and deleting files.

- [ ] **Task 3.1: Redux Document Slice & API Services**
  - Create `src/redux/features/documents/documentApi.ts` wrapping `/api/documents` endpoints.
  - Create `src/redux/features/documents/documentSlice.ts` for managing document lists, pagination, active search queries, active category filters, and file operation loading states.

- [ ] **Task 3.2: File Upload Modal with Multi-part Form**
  - Wire up the Upload Modal in `MainLayout.tsx` with drag-and-drop file support.
  - Allow selecting target folder context before uploading.
  - Add real-time upload progress indicators and payload size validation (max 10MB limit).
  - Trigger `POST /api/documents` multipart upload.

- [ ] **Task 3.3: Dynamic Document List & Dashboard Integration**
  - Connect `Dashboard.tsx` to `GET /api/documents` with pagination, folder filtering, and category filtering.
  - Render status indicators for AI parsing lifecycle (`PROCESSING` ⏳, `READY` ✅, `FAILED` ❌).

- [ ] **Task 3.4: Real-time Search & Scope Filtering**
  - Connect the top `Navbar.tsx` search input (`Cmd + K`) to `GET /api/documents/search`.
  - Support scope selection tabs (`ALL`, `OWNED`, `SHARED`).

- [ ] **Task 3.5: AI Category Aggregation in Sidebar**
  - Connect `Sidebar.tsx` AI Categories section to `GET /api/documents/categories`.
  - Display real counts per category (Invoices, Resumes, Legal, Academic, etc.) and support one-click category filtering.

- [ ] **Task 3.6: File Operations (Download, Rename, Move, Reprocess, Delete)**
  - Implement file download action calling `GET /api/documents/{id}/content?download=true`.
  - Implement document rename modal (`PATCH /api/documents/{id}`).
  - Implement document move to folder (`POST /api/documents/{id}/move`).
  - Implement manual AI re-process trigger (`POST /api/documents/{id}/reprocess`).
  - Implement permanent file deletion (`DELETE /api/documents/{id}`).

---

### Phase 4: Document Versioning & Snapshot Restoration

> **Goal**: Provide historical version tracking, previewing, and one-click version rollback.

- [ ] **Task 4.1: Redux Versioning Slice & API Services**
  - Add API handlers for `/api/documents/{id}/versions`.

- [ ] **Task 4.2: Document Content Replacement UI**
  - Build UI dialog for uploading a new version of an existing document (`PUT /api/documents/{id}/content`).

- [ ] **Task 4.3: Version History Drawer / Modal**
  - Build Version History modal showing list of past versions (version number, file size, creation timestamp).
  - Enable historical version download (`GET /api/documents/{id}/versions/{versionId}/content`).
  - Enable one-click version restoration (`POST /api/documents/{id}/versions/{versionId}/restore`).

---

### Phase 5: Sharing, Granular Access Control & Collaborative Workspace

> **Goal**: Enable document owners to manage permissions (`VIEWER` / `EDITOR`) by user email and shared user collaboration views.

- [ ] **Task 5.1: Share Document Modal**
  - Build Share Document dialog displaying current active share permissions (`GET /api/documents/{id}/shares`).
  - Allow adding new user shares by email address with role pickers (`VIEWER` or `EDITOR`) via `POST /api/documents/{id}/shares`.
  - Support modifying existing shared roles (`PATCH`) and revoking share access (`DELETE`).

- [ ] **Task 5.2: Shared With Me Section**
  - Connect `Sidebar.tsx` "Shared with Me" item to `GET /api/documents/shared-with-me`.
  - Render shared file list with owner details and caller's permission badge (`VIEWER` vs `EDITOR`).
  - Allow shared users to voluntarily leave shared documents (`DELETE /api/documents/{id}/shares/{myUserId}`).

---

### Phase 6: Interactive File Viewer & AI Metadata Inspector UI

> **Goal**: Deliver a high-end preview experience and deep visibility into AI-extracted keywords and confidence scores.

- [ ] **Task 6.1: Document Previewer Modal**
  - Build modal previewer supporting inline viewing for PDFs, images (PNG/JPG/WEBP), text files, and video files.
  - Provide fallback download prompt for unsupported binary files.

- [ ] **Task 6.2: AI Metadata & Keyword Inspector Sidebar**
  - Build slide-over drawer to view document metadata: Cloudinary resource info, exact mime type, size, upload date, assigned category.
  - Display AI-extracted keyword tags alongside confidence percentage scores (`e.g., balance sheet: 95%`).

---

### Phase 7: User Profile, Settings, & UX Refinement

> **Goal**: Complete secondary user views, polish design aesthetics, improve error handling, and audit performance.

- [ ] **Task 7.1: User Profile & Storage Overview Page**
  - Build `/profile` or `/settings` page displaying logged-in user profile, role badge (`USER` / `ADMIN`), and storage usage bar based on Cloudinary stats.

- [ ] **Task 7.2: Global Notifications System**
  - Build real-time notification drawer in `Navbar.tsx` for AI analysis completion and document share invites.

- [ ] **Task 7.3: UX Polish, Skeleton Loaders & Error Boundaries**
  - Add skeleton loaders for document grids and sidebars during API fetch states.
  - Implement React Error Boundaries to prevent unexpected UI crashes.
  - Conduct full responsive layout test on mobile, tablet, and desktop viewports.

---

## Phase Execution Dependencies Matrix

| Phase | Depends On | Unlocks |
| :--- | :--- | :--- |
| **Phase 1: API Infrastructure** | Pre-requisite | All subsequent API phases |
| **Phase 2: Folder Management** | Phase 1 | Folder-based file organization in Phase 3 |
| **Phase 3: Document Management** | Phase 1, Phase 2 | Versioning (Phase 4), Sharing (Phase 5), Viewer (Phase 6) |
| **Phase 4: Document Versioning** | Phase 3 | Version rollback capabilities |
| **Phase 5: Document Sharing** | Phase 3 | Multi-user collaboration & shared view |
| **Phase 6: File Preview & AI Inspection** | Phase 3 | High-fidelity file viewing |
| **Phase 7: Profile & UX Polish** | Phases 1–6 | Production readiness |
