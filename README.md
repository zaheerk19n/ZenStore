# ZenStore - Enterprise AI-Powered Document Management System

ZenStore is a modern, high-performance, enterprise-grade Document Management and Organization System. Built with a decoupled 3-tier microservice architecture, ZenStore delivers multi-tenant cloud storage, hierarchical folder navigation, granular permission-based file sharing, historical version control, real-time search, and automated asynchronous AI document categorization & keyword extraction.

---

## Table of Contents

- [System Architecture](#system-architecture)
- [Microservices Breakdown](#microservices-breakdown)
- [Key Platform Features](#key-platform-features)
- [Repository Structure](#repository-structure)
- [Database Schema & Data Model](#database-schema--data-model)
- [AI Microservice Integration Contract](#ai-microservice-integration-contract)
- [Environment Configuration](#environment-configuration)
- [Local Development & Setup Guide](#local-development--setup-guide)
- [Testing & Build Verification](#testing--build-verification)
- [API Reference Cheat Sheet](#api-reference-cheat-sheet)

---

## System Architecture

ZenStore is architected as three decoupled services communicating over secure REST API contracts:

```mermaid
flowchart TB
    subgraph Client ["Client Tier (Browser)"]
        UI["ZenStore Frontend\n(React 19 + Redux Toolkit + Vite 8)"]
    end

    subgraph CoreBackend ["Core API Tier"]
        API["Spring Boot Backend\n(Java 21 + Spring Security)"]
        DB[(PostgreSQL Database\nMetadata & Shares)]
        CLOUD["Cloudinary Storage\nBinary Storage Engine"]
    end

    subgraph AIService ["AI Processing Tier"]
        AI["ZenStore AI Service\n(FastAPI + TF-IDF + PyPDF)"]
    end

    UI -- "REST + JWT Access / Refresh Cookie" --> API
    API -- "JPA / SQL Queries" --> DB
    API -- "Upload / Stream Files" --> CLOUD
    API -- "Async Worker Request (X-API-Key)" --> AI
    AI -- "Extracted Category & Keywords" --> API
```

### Communication Flow
1. **User Request**: The user interacts with the **React 19 Frontend Dashboard**, which attaches JWT access tokens to outgoing HTTP requests via Axios interceptors.
2. **Metadata & Binary Handling**: The **Spring Boot 3.3 Backend** streams binary uploads to **Cloudinary** and persists metadata (folders, permissions, versions, notifications) in **PostgreSQL**.
3. **Asynchronous AI Enrichment**: On file upload or replacement, the backend dispatches a non-blocking request to the **Python FastAPI AI Service** (`POST /api/v1/analyze`).
4. **AI Categorization & Extraction**: The AI worker parses raw binary text (PDF, Word DOCX, TXT), classifies the document into one of 7 domain categories, extracts up to 20 TF-IDF score-ranked keywords, and returns results to Spring Boot to update the document record and notify the user.

---

## Microservices Breakdown

| Service | Technology Stack | Description | Directory |
| :--- | :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Redux Toolkit, React Router v7 | Responsive web dashboard featuring interactive folder trees, document previewers, drag-and-drop uploads, search modals, and version management. | [`/frontend`](./frontend) |
| **Backend** | Java 21, Spring Boot 3.3.5, Spring Security, Spring Data JPA, PostgreSQL, Cloudinary SDK | Core REST API managing authentication, dual-token security, folder hierarchies, permissions, versions, storage metrics, and AI service dispatching. | [`/backend`](./backend) |
| **AI Service** | Python 3.11+, FastAPI, Pydantic v2, PyPDF, python-docx, scikit-learn TF-IDF | Asynchronous microservice performing multi-format text extraction, domain categorization, and score-based keyword extraction. | [`/ai-service`](./ai-service) |

---

## Key Platform Features

### 1. Dual-Token JWT & Cookie Security
- Short-lived **JWT Access Tokens** stored securely in frontend Redux memory.
- Long-lived **HTTP-Only Refresh Cookies** with automated server-side rotation and revocation tracking.
- Automatic background session restoration on app initialization and silent 401 request retry interceptors.

### 2. Hierarchical Folder Navigation
- Multi-level nested folder creation, renaming, moving, and cascading deletion safeguards.
- Dynamic breadcrumb path trails (`Root / Projects / Q3 Reports`).
- Recursive `SidebarFolderTree` with on-demand subfolder loading, chevron expand/collapse, and path auto-expansion.

### 3. Asynchronous AI Categorization & Keyword Extraction
- Domain classification across **7 Categories**: *Financial Statement*, *Legal Agreement*, *Resume*, *Invoice*, *Technical Documentation*, *Academic Paper*, and *General Document*.
- Score-based keyword extraction ranking up to **20 tags** paired with numeric confidence scores (0.00 to 1.00 scale) using TF-IDF term salience.
- Automatic background lifecycle (`PROCESSING` ⏳ → `READY` ✅ / `FAILED` ❌) and manual re-process triggers.

### 4. Historical Version Control & One-Click Rollback
- Content replacement updates file data while preserving complete historical snapshots in `document_versions`.
- Download or stream specific historical versions at any time.
- Instant snapshot restoration reverting the document state while creating a new safety snapshot.

### 5. Role-Based Document Sharing & Collaboration
- Granular permission assignment per document:
  - `OWNER`: Full control (rename, move, replace, reprocess, share, revoke, delete).
  - `EDITOR`: Content replacement, renaming, and AI reprocessing.
  - `VIEWER`: Read and download access only.
- Collaborator management modal to grant, modify, or revoke permissions by email.
- **Shared With Me** section displaying shared files with permission badges.

### 6. Search, Scope Filtering & Category Aggregations
- Global modal search (`Cmd + K`) searching file names and AI-extracted keywords.
- Scope selection tabs: `ALL` accessible documents, `OWNED` files, or `SHARED` files.
- Category aggregation counts displaying real document counts per category in the sidebar.

### 7. Interactive File Previewer & AI Metadata Inspector
- `DocumentPreviewModal`: Inline previewer supporting PDFs (iframe), images (PNG/JPG/WEBP), plain text, code files, and videos with download fallbacks.
- `AIMetadataInspector`: Slide-over inspector showing Cloudinary resource details, mime type, size, upload date, assigned category, score-based keywords, and reprocess actions.

### 8. Admin Storage Pool & User Quota Management
- User profile page (`/profile`) displaying storage quota utilization (`GET /api/users/me/storage`) and account self-deletion flow.
- Admin dashboard (`/admin`) presenting platform-wide Cloudinary pool statistics, per-user storage breakdowns, file count totals, and averages.

---

## Repository Structure

```
ZenStore/
├── frontend/                                # React 19 Client Web Application
│   ├── src/
│   │   ├── components/                      # UI components (auth, documents, folders, layout, ui)
│   │   ├── pages/                           # Main pages (Dashboard, Login, Profile, AdminDashboard, NotFound)
│   │   ├── redux/                           # Redux Toolkit store & feature slices
│   │   ├── routes/                          # React Router DOM v7 definitions & ProtectedRoute
│   │   └── services/                        # Axios security client & API endpoints
│   ├── package.json                         # Dependencies & build scripts
│   ├── vite.config.ts                       # Vite 8 build & Tailwind plugin config
│   ├── TASKS.md                             # Phase-by-phase frontend task roadmap
│   └── README.md                            # Detailed frontend documentation
│
├── backend/                                 # Spring Boot 3.3 Java REST API
│   ├── src/main/java/com/zenstore/
│   │   ├── ai/                              # AI Service HTTP client integration
│   │   ├── config/                          # Security, JWT, CORS & Cloudinary configuration
│   │   ├── controller/                      # REST API controllers
│   │   ├── dto/                             # Data Transfer Objects & validation schemas
│   │   ├── model/                           # JPA Entity models
│   │   ├── repository/                      # Spring Data JPA repository interfaces
│   │   └── service/                         # Business logic services
│   ├── pom.xml                              # Maven build specification
│   ├── docker-compose.yml                   # PostgreSQL database container configuration
│   ├── README.md                            # Detailed backend documentation
│   └── HELP.md                              # Spring Boot developer reference
│
├── ai-service/                              # Python FastAPI AI Worker Microservice
│   ├── app/
│   │   ├── api/                             # Router endpoints (/analyze, /health, security)
│   │   ├── core/                            # Config, logging, exceptions
│   │   ├── extractors/                      # Text extractors (PDF, DOCX, TXT, Factory)
│   │   ├── nlp/                             # Categorizer & KeywordExtractor (TF-IDF)
│   │   ├── schemas/                         # Pydantic data schemas
│   │   └── main.py                          # FastAPI application initialization
│   ├── tests/                               # 24 pytest unit & integration tests
│   ├── Dockerfile                           # Container definition file
│   ├── requirements.txt                     # Python dependencies
│   ├── TASKS.md                             # Phase-by-phase AI service task roadmap
│   └── README.md                            # Detailed AI service documentation
│
└── README.md                                # System-wide monorepo documentation
```

---

## Database Schema & Data Model

The PostgreSQL database manages 8 interconnected tables:

```mermaid
erDiagram
    users ||--o{ refresh_tokens : owns
    users ||--o{ folders : owns
    users ||--o{ documents : owns
    users ||--o{ document_permissions : granted
    users ||--o{ notifications : receives
    folders ||--o{ folders : parent
    folders ||--o{ documents : contains
    documents ||--o{ document_keywords : has
    documents ||--o{ document_permissions : shares
    documents ||--o{ document_versions : versions
```

| Table Name | Primary Key | Key Foreign Keys | Purpose |
| :--- | :--- | :--- | :--- |
| `users` | `id` (UUID) | None | User credentials, BCrypt password hash, role (`USER`/`ADMIN`). |
| `refresh_tokens` | `id` (UUID) | `user_id` → `users.id` | Server-side refresh token hashes, expiration, and revocation status. |
| `folders` | `id` (UUID) | `owner_id` → `users.id`, `parent_id` → `folders.id` | Hierarchical directory tree structure per user. |
| `documents` | `id` (UUID) | `owner_id` → `users.id`, `folder_id` → `folders.id` | File metadata, Cloudinary public ID, AI category, processing status. |
| `document_keywords` | `id` (BIGINT) | `document_id` → `documents.id` | AI-extracted keywords and numeric confidence scores. |
| `document_permissions` | `id` (UUID) | `document_id` → `documents.id`, `user_id` → `users.id` | Granular share permissions (`VIEWER` or `EDITOR`). |
| `document_versions` | `id` (UUID) | `document_id` → `documents.id` | Immutable historical document content snapshots. |
| `notifications` | `id` (UUID) | `user_id` → `users.id` | In-app user notifications for shares and AI processing events. |

---

## AI Microservice Integration Contract

When `AI_ENABLED=true`, the Spring Boot backend dispatches document streams to the AI worker over HTTP:

- **Endpoint**: `POST http://localhost:8000/api/v1/analyze`
- **Security Header**: `X-API-Key: dev-only-change-me`
- **Payload Format**: `multipart/form-data` (`file`, `fileName`, `mimeType`)

### JSON Response Schema (`200 OK`)
```json
{
  "category": "Financial Statement",
  "keywords": [
    { "keyword": "balance sheet", "score": 0.95 },
    { "keyword": "quarterly revenue", "score": 0.88 },
    { "keyword": "operating expenses", "score": 0.82 }
  ]
}
```

---

## Environment Configuration

### 1. Spring Boot Backend (`backend/.env` or `application.yml`)
```env
DB_URL=jdbc:postgresql://localhost:5432/zenstore
DB_USER=zenstore
DB_PASSWORD=zaheer
JWT_SECRET=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
CORS_ORIGINS=http://localhost:5173
COOKIE_SECURE=false
COOKIE_SAMESITE=Lax
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
AI_ENABLED=true
AI_SERVICE_URL=http://localhost:8000
AI_SERVICE_API_KEY=dev-only-change-me
```

### 2. Python AI Service (`ai-service/.env`)
```env
HOST=0.0.0.0
PORT=8000
AI_SERVICE_API_KEY=dev-only-change-me
MAX_FILE_SIZE_MB=10
LOG_LEVEL=INFO
```

### 3. React Frontend (`frontend/.env`)
```env
VITE_API_BASE_URL=http://localhost:8080
```

---

## Local Development & Setup Guide

### Prerequisites
- **Java JDK 21**
- **Node.js v18+** & **npm v9+**
- **Python 3.11+**
- **Docker & Docker Compose**

### Step-by-Step Launch Instructions

#### Step 1: Start PostgreSQL Database
```bash
cd backend
docker compose up -d
```

#### Step 2: Start Spring Boot Backend
```bash
cd backend
# On Linux/macOS:
./mvnw spring-boot:run
# On Windows PowerShell:
.\mvnw.cmd spring-boot:run
```
*Backend runs on `http://localhost:8080`.*

#### Step 3: Start Python AI Microservice
```bash
cd ai-service
# Create virtual environment
python -m venv venv
# Activate virtual environment (Windows PowerShell)
.\venv\Scripts\Activate.ps1
# Install dependencies
pip install -r requirements.txt
# Launch FastAPI server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
*AI Service runs on `http://localhost:8000` (Docs available at `http://localhost:8000/docs`).*

#### Step 4: Start React Frontend Application
```bash
cd frontend
npm install
npm run dev
```
*Frontend app runs on `http://localhost:5173`.*

---

## Testing & Build Verification

All three microservices contain test suites verified to pass cleanly:

### 1. Spring Boot Backend Tests
```bash
cd backend
.\mvnw.cmd test
```
*Result*: `BUILD SUCCESS` (Context loading, JPA entity verification, Security filter validation).

### 2. Python AI Service Pytest Suite
```bash
cd ai-service
.\venv\Scripts\pytest.exe
```
*Result*: `24 passed` (Parsing extractors, category classifier, TF-IDF keyword generator, and REST integration tests).

### 3. React Frontend Production Build
```bash
cd frontend
npm run build
```
*Result*: `Built successfully in dist/` (TypeScript compilation & Vite production bundle created).

---

## API Reference Cheat Sheet

| Service | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Register new user account |
| **Auth** | `POST` | `/api/auth/login` | Authenticate user & issue JWT + Cookie |
| **Auth** | `POST` | `/api/auth/refresh` | Rotate access & refresh tokens |
| **Auth** | `POST` | `/api/auth/logout` | Invalidate session refresh token |
| **Users** | `GET` | `/api/users/me` | Fetch authenticated user profile |
| **Users** | `GET` | `/api/users/me/storage` | Fetch user storage quota stats |
| **Users** | `DELETE`| `/api/users/me` | Delete account and all user data |
| **Folders**| `POST` | `/api/folders` | Create folder |
| **Folders**| `GET`  | `/api/folders` | List subfolders or root folders |
| **Folders**| `GET`  | `/api/folders/{id}/path` | Fetch dynamic breadcrumb trail path |
| **Documents**| `POST`| `/api/documents` | Upload document file (multipart) |
| **Documents**| `GET` | `/api/documents` | List owned documents |
| **Documents**| `GET` | `/api/documents/search` | Global search across documents |
| **Documents**| `GET` | `/api/documents/categories` | Get aggregated category counts |
| **Documents**| `PUT` | `/api/documents/{id}/content` | Upload new document version |
| **Documents**| `POST`| `/api/documents/{id}/reprocess` | Re-trigger AI analysis worker |
| **Versions**| `GET` | `/api/documents/{id}/versions` | List historical file versions |
| **Versions**| `POST`| `/api/documents/{id}/versions/{vId}/restore` | Rollback to historical snapshot |
| **Shares** | `GET` | `/api/documents/shared-with-me` | List documents shared with user |
| **Shares** | `POST` | `/api/documents/{id}/shares` | Grant document access by email |
| **Notifications**| `GET` | `/api/notifications` | List user notifications |
| **Admin**  | `GET` | `/api/admin/storage-stats` | Platform Cloudinary pool metrics |
| **AI Work**| `POST` | `/api/v1/analyze` | Process file for category & keywords |
| **AI Work**| `GET`  | `/health` | Liveness check probe |

---

## License

This project is licensed under the MIT License. See individual service directories for specific license details.
