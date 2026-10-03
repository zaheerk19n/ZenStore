# ZenStore Backend

A enterprise-grade, high-performance Document Management and Organization System API built with **Spring Boot 3.3**, **Java 21**, **PostgreSQL**, **Spring Security + JWT**, and **Cloudinary**.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Database Schema Details](#database-schema-details)
- [Environment Variables](#environment-variables)
- [Setup and Installation Instructions](#setup-and-installation-instructions)
- [API Endpoints Documentation](#api-endpoints-documentation)
- [AI Service Integration Contract](#ai-service-integration-contract)
- [Build, Test & Verification Status](#build-test--verification-status)

---

## Project Overview

ZenStore Backend handles secure multi-tenant document storage, hierarchical folder navigation, role-based sharing, document versioning, asynchronous AI-powered categorization & keyword extraction, in-app notifications, and admin-level platform storage oversight. Files are securely uploaded to Cloudinary, metadata is stored in PostgreSQL, and document access is controlled strictly via JWT and granular permission levels.

---

## Key Features

1. **Authentication & Session Management**
   - User registration and login using BCrypt password hashing.
   - Dual-token security mechanism: short-lived **JWT Access Tokens** (passed via HTTP headers) and long-lived **HTTP-only Refresh Cookies** with automated rotation and server-side revocation tracking.

2. **Cloud-Based File Storage**
   - Direct streaming integration with **Cloudinary** for scalable file storage.
   - Built-in mime type detection and payload validation (configurable maximum file size limits).

3. **Hierarchical Folder Management**
   - Nested folder structures with parent-child relationships.
   - Navigation utilities including breadcrumb path generation, parent/root listing, renaming, moving folders, and cascading deletion checks.

4. **Role-Based Sharing & Granular Permissions**
   - Access levels per document:
     - `OWNER`: Full administrative access (rename, move, replace, reprocess, share, delete).
     - `EDITOR`: Read, download, content replacement, renaming, and AI reprocessing.
     - `VIEWER`: Read and download access only.
   - Ability for owners to grant/update/revoke access by email, and for shared users to voluntarily leave a shared document.

5. **Document Versioning & Restoration**
   - Version history tracking whenever document content is updated.
   - Download or stream specific historical versions of files.
   - One-click version restoration (reverting to an earlier version preserves the existing state as a new historical snapshot).

6. **Asynchronous AI Categorization & Keyword Extraction**
   - Non-blocking background worker pool for AI processing.
   - Automatic execution on file upload or content replacement.
   - Categorization, score-based keyword extraction (up to 20 keywords per document), status lifecycle (`PROCESSING` → `READY` / `FAILED`), and automatic retry on startup for interrupted jobs.

7. **Search & Analytics**
   - Multi-criteria filtering by name, keywords, category, folder context, and scope (`ALL`, `OWNED`, `SHARED`).
   - Category statistics endpoint providing document counts grouped by category across accessible documents.

8. **In-App Notification System**
   - Server-side notification persistence in the `notifications` table.
   - Notifications generated for events such as document shares and AI processing completion.
   - Per-user read/unread tracking with mark-as-read and mark-all-read support.

9. **Admin Platform Storage Dashboard**
   - ADMIN-only endpoint reporting platform-wide Cloudinary storage pool statistics.
   - Includes total platform usage, per-user breakdowns, file counts, and average file sizes.

10. **User Account & Storage Management**
    - User storage stats endpoint (`GET /api/users/me/storage`) returning used bytes and usage percentage.
    - Full account self-deletion (`DELETE /api/users/me`) cascading across documents, folders, Cloudinary assets, and tokens.

---

## Technology Stack

- **Core Framework**: Java 21, Spring Boot 3.3.5
- **Security**: Spring Security 6, JJWT (`io.jsonwebtoken:jjwt-api:0.12.6`), BCrypt
- **Database & ORM**: PostgreSQL, Spring Data JPA, Hibernate, Transaction Management
- **Cloud Storage**: Cloudinary Java SDK (`com.cloudinary:cloudinary-http45:1.39.0`)
- **Utilities**: Lombok, Jakarta Bean Validation (`spring-boot-starter-validation`)
- **Build Tool**: Apache Maven (`./mvnw`)
- **Containerization**: Docker & Docker Compose

---

## Database Schema Details

The database comprises 8 key entity tables managed via PostgreSQL:

```
                      +-------------------+
                      |       users       |
                      +-------------------+
                      | id (UUID, PK)     |
                      | name              |
                      | email (UNIQUE)    |
                      | password_hash     |
                      | role              |
                      | created_at        |
                      | updated_at        |
                      +---------+---------+
                                |
        +-----------------------+-----------------------------+
        |                       |                             |
        v                       v                             v
+---------------+       +---------------+           +---------------+
| refresh_tokens|       |    folders    |           |   documents   |
+---------------+       +---------------+           +---------------+
| id (PK)       |       | id (PK)       |           | id (PK)       |
| user_id (FK)  |       | owner_id (FK) |           | owner_id (FK) |
| token_hash    |       | parent_id(FK) |           | folder_id(FK) |
| expires_at    |       | name          |           | name          |
| revoked       |       | created_at    |           | mime_type     |
| created_at    |       | updated_at    |           | size_bytes    |
+---------------+       +---------------+           | cloud_pub_id  |
                                                    | resource_type |
+---------------+                                   | category      |
| notifications |                                   | status        |
+---------------+                                   | created_at    |
| id (PK)       |                                   | updated_at    |
| user_id (FK)  |                                   +-------+-------+
| type          |                                           |
| title         |         +---------------------------+-----+-----+
| message       |         |                           |           |
| document_id   |         v                           v           v
| read          | +-----------------+  +-------------------+  +------------------+
| created_at    | |document_keywords|  |document_permissions|  |document_versions |
+---------------+ +-----------------+  +-------------------+  +------------------+
                  | id (PK)         |  | id (PK)           |  | id (PK)          |
                  | document_id(FK) |  | document_id (FK)  |  | document_id (FK) |
                  | keyword         |  | user_id (FK)      |  | version_number   |
                  | score           |  | role              |  | cloud_pub_id     |
                  +-----------------+  | created_at        |  | resource_type    |
                                       +-------------------+  | mime_type        |
                                                              | size_bytes       |
                                                              | created_at       |
                                                              +------------------+
```

### Table Specifications

1. **`users`**: User profiles and authentication data.
   - `id` (UUID, Primary Key)
   - `name` (VARCHAR, Not Null)
   - `email` (VARCHAR, Unique, Not Null)
   - `password_hash` (VARCHAR, Not Null)
   - `role` (ENUM: `USER`, `ADMIN`)
   - `created_at`, `updated_at` (TIMESTAMP)

2. **`refresh_tokens`**: Active/revoked refresh token hashes for session security.
   - `id` (UUID, Primary Key)
   - `user_id` (UUID, Foreign Key → `users.id`)
   - `token_hash` (VARCHAR, Not Null)
   - `expires_at` (TIMESTAMP, Not Null)
   - `revoked` (BOOLEAN, Default `false`)
   - `created_at` (TIMESTAMP)

3. **`folders`**: Directory hierarchy per user.
   - `id` (UUID, Primary Key)
   - `owner_id` (UUID, Foreign Key → `users.id`)
   - `parent_id` (UUID, Self-referential Foreign Key → `folders.id`, Nullable)
   - `name` (VARCHAR, Not Null)
   - `created_at`, `updated_at` (TIMESTAMP)

4. **`documents`**: Document metadata and Cloudinary storage identifiers.
   - `id` (UUID, Primary Key)
   - `owner_id` (UUID, Foreign Key → `users.id`)
   - `folder_id` (UUID, Foreign Key → `folders.id`, Nullable)
   - `name` (VARCHAR, Not Null)
   - `mime_type` (VARCHAR, Not Null)
   - `size_bytes` (BIGINT, Not Null)
   - `cloudinary_public_id` (VARCHAR, Not Null)
   - `resource_type` (VARCHAR, e.g. `raw`, `image`, `video`)
   - `category` (VARCHAR, Nullable, updated by AI)
   - `status` (ENUM: `PROCESSING`, `READY`, `FAILED`)
   - `created_at`, `updated_at` (TIMESTAMP)

5. **`document_keywords`**: Extracted tags and confidence scores.
   - `id` (BIGSERIAL, Primary Key)
   - `document_id` (UUID, Foreign Key → `documents.id`)
   - `keyword` (VARCHAR, Not Null)
   - `score` (DOUBLE PRECISION, Not Null)

6. **`document_permissions`**: Explicit shares between users and documents.
   - `id` (UUID, Primary Key)
   - `document_id` (UUID, Foreign Key → `documents.id`)
   - `user_id` (UUID, Foreign Key → `users.id`)
   - `role` (ENUM: `VIEWER`, `EDITOR`)
   - `created_at` (TIMESTAMP)

7. **`document_versions`**: Immutable historical file versions.
   - `id` (UUID, Primary Key)
   - `document_id` (UUID, Foreign Key → `documents.id`)
   - `version_number` (INT, Not Null)
   - `cloudinary_public_id` (VARCHAR, Not Null)
   - `resource_type` (VARCHAR, Not Null)
   - `mime_type` (VARCHAR, Not Null)
   - `size_bytes` (BIGINT, Not Null)
   - `created_at` (TIMESTAMP)

8. **`notifications`**: In-app user notifications.
   - `id` (UUID, Primary Key)
   - `user_id` (UUID, Foreign Key → `users.id`)
   - `type` (VARCHAR, e.g. `DOCUMENT_SHARED`, `AI_COMPLETE`)
   - `title` (VARCHAR, Not Null)
   - `message` (VARCHAR, Not Null)
   - `document_id` (UUID, Nullable, reference to related document)
   - `read` (BOOLEAN, Default `false`)
   - `created_at` (TIMESTAMP)

---

## Environment Variables

Configured via `src/main/resources/application.yml` or overridden via a `.env` file in the root directory:

| Environment Variable | Description | Default Value | Required |
| :--- | :--- | :--- | :--- |
| `DB_URL` | PostgreSQL JDBC Connection URL | `jdbc:postgresql://localhost:5432/zenstore` | No |
| `DB_USER` | PostgreSQL Username | `zenstore` | No |
| `DB_PASSWORD` | PostgreSQL Password | `zaheer` | No |
| `JWT_SECRET` | Base64-encoded secret key (min 32 bytes) | *Development Key* | **Yes (in Prod)** |
| `CORS_ORIGINS` | Allowed origins for CORS policy | `http://localhost:5173` | No |
| `COOKIE_SECURE` | Set `true` to require HTTPS for refresh cookies | `false` | **Yes (in Prod)** |
| `COOKIE_SAMESITE` | Cookie SameSite policy (`Lax`, `Strict`, `None`) | `Lax` | No |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary Cloud Name | - | **Yes (for storage)** |
| `CLOUDINARY_API_KEY` | Cloudinary API Key | - | **Yes (for storage)** |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret | - | **Yes (for storage)** |
| `AI_ENABLED` | Toggle Python AI microservice integration | `false` | No |
| `AI_SERVICE_URL` | Python AI microservice base URL | `http://localhost:8000` | No |
| `AI_SERVICE_API_KEY` | Secret key sent via `X-API-Key` header | `dev-only-change-me` | No |

---

## Setup and Installation Instructions

### Prerequisites

- **Java JDK 21** or later
- **Docker & Docker Compose** (for running PostgreSQL)
- **Cloudinary Account** (for file uploads)

### Step-by-Step Setup

1. **Clone the repository and enter backend directory**:
   ```bash
   cd backend
   ```

2. **Create environment file**:
   Copy `.env.example` to `.env` and supply your Cloudinary credentials:
   ```bash
   cp .env.example .env
   ```

3. **Start PostgreSQL database**:
   ```bash
   docker compose up -d
   ```

4. **Build and compile project**:
   - On Linux/macOS:
     ```bash
     ./mvnw clean compile
     ```
   - On Windows:
     ```cmd
     .\mvnw.cmd clean compile
     ```

5. **Run Application**:
   ```bash
   ./mvnw spring-boot:run
   ```
   The backend API will start on `http://localhost:8080`.

6. **Run Tests**:
   ```bash
   ./mvnw test
   ```

---

## API Endpoints Documentation

All endpoints except `/api/auth/**` require an `Authorization: Bearer <accessToken>` HTTP header.

### 1. Authentication (`/api/auth`)

| Method | Endpoint | Description | Request Body / Params | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user | `{"name": "...", "email": "...", "password": "..."}` | `201 Created` + JWT Access Token + HTTP-Only Cookie |
| `POST` | `/api/auth/login` | Authenticate user | `{"email": "...", "password": "..."}` | `200 OK` + JWT Access Token + HTTP-Only Cookie |
| `POST` | `/api/auth/refresh` | Rotate access & refresh tokens | Uses `refresh_token` HTTP cookie | `200 OK` + New Access Token + New Cookie |
| `POST` | `/api/auth/logout` | Invalidate current refresh token | Uses `refresh_token` HTTP cookie | `204 No Content` + Clears Cookie |

### 2. User Profile & Account (`/api/users`)

| Method | Endpoint | Description | Headers | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/users/me` | Fetch authenticated user details | `Bearer <token>` | `200 OK` (`id`, `name`, `email`, `role`) |
| `GET` | `/api/users/me/storage` | Fetch user's storage usage stats | `Bearer <token>` | `200 OK` (`usedBytes`, `usagePercentage`) |
| `DELETE` | `/api/users/me` | Delete own account and all data | `Bearer <token>` | `204 No Content` |

### 3. Folder Management (`/api/folders`)

| Method | Endpoint | Description | Query / Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/folders` | Create a folder | `{"name": "...", "parentId": "UUID (optional)"}` | `201 Created` |
| `GET` | `/api/folders` | List subfolders or root folders | `?parentId=<folderId>` (omit for root) | `200 OK` (List of folders) |
| `GET` | `/api/folders/{id}/path` | Fetch breadcrumb trail path | Path parameter `{id}` | `200 OK` (List of parent folders down to current) |
| `PATCH` | `/api/folders/{id}` | Rename folder | `{"name": "..."}` | `200 OK` |
| `POST` | `/api/folders/{id}/move` | Move folder to a new parent | `{"parentId": "UUID (optional)"}` | `200 OK` |
| `DELETE` | `/api/folders/{id}` | Delete empty folder | Path parameter `{id}` | `204 No Content` |

### 4. Document Operations (`/api/documents`)

| Method | Endpoint | Description | Request Payload / Params | Required Role |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/documents` | Upload a new document | Multipart: `file`, `folderId` (optional) | Any authenticated user |
| `GET` | `/api/documents` | List user's owned documents | `?q=&category=&folderId=&root=true&page=0&size=20` | Any authenticated user |
| `GET` | `/api/documents/search` | Search accessible documents | `?q=&category=&scope=ALL\|OWNED\|SHARED&page=0&size=20` | Any authenticated user |
| `GET` | `/api/documents/categories` | Get category aggregation counts | None | Any authenticated user |
| `GET` | `/api/documents/{id}` | Get document metadata | Path parameter `{id}` | `VIEWER`+ |
| `PATCH` | `/api/documents/{id}` | Rename document | Body: `{"name": "..."}` | `EDITOR`+ |
| `POST` | `/api/documents/{id}/move` | Move document to folder | Body: `{"folderId": "UUID (null for root)"}` | `OWNER` |
| `PUT` | `/api/documents/{id}/content` | Replace document file content | Multipart: `file` | `EDITOR`+ |
| `POST` | `/api/documents/{id}/reprocess` | Re-trigger AI analysis job | Path parameter `{id}` | `EDITOR`+ (returns `202 Accepted`) |
| `GET` | `/api/documents/{id}/content` | Stream / Download file | `?download=true` (forces attachment header) | `VIEWER`+ |
| `DELETE` | `/api/documents/{id}` | Delete document permanently | Path parameter `{id}` | `OWNER` |

### 5. Document Versioning (`/api/documents/{id}/versions`)

| Method | Endpoint | Description | Request / Query | Required Role |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/documents/{id}/versions` | List all historical versions | Path parameter `{id}` | `VIEWER`+ |
| `GET` | `/api/documents/{id}/versions/{versionId}/content` | Stream/Download historical version | `?download=true` | `VIEWER`+ |
| `POST` | `/api/documents/{id}/versions/{versionId}/restore` | Revert document to historical version | Path parameters `{id}`, `{versionId}` | `EDITOR`+ |

### 6. Document Sharing (`/api/documents`)

| Method | Endpoint | Description | Body / Params | Required Role |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/documents/shared-with-me` | List documents shared with caller | `?page=0&size=20` | Any authenticated user |
| `GET` | `/api/documents/{id}/shares` | List active shares for document | Path parameter `{id}` | `OWNER` |
| `POST` | `/api/documents/{id}/shares` | Grant access to another user | `{"email": "...", "role": "VIEWER"\|"EDITOR"}` | `OWNER` |
| `PATCH` | `/api/documents/{id}/shares/{userId}` | Update shared user's role | `{"role": "VIEWER"\|"EDITOR"}` | `OWNER` |
| `DELETE` | `/api/documents/{id}/shares/{userId}` | Revoke access or leave shared doc | Path parameters `{id}`, `{userId}` | `OWNER` (or caller's own `{userId}`) |

### 7. Notifications (`/api/notifications`)

| Method | Endpoint | Description | Query / Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | List caller's notifications (paginated) | `?page=0&size=50` | `200 OK` (List of notifications) |
| `PATCH` | `/api/notifications/{id}/read` | Mark a single notification as read | Path parameter `{id}` | `200 OK` (Updated notification) |
| `POST` | `/api/notifications/read-all` | Mark all notifications as read | None | `200 OK` |

### 8. Admin (`/api/admin`) — ADMIN role required

| Method | Endpoint | Description | Headers | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/storage-stats` | Platform-wide Cloudinary storage pool stats | `Bearer <adminToken>` | `200 OK` (total usage, per-user breakdown, file count, averages) |

---

## AI Service Integration Contract

When `AI_ENABLED=true`, the Spring Boot backend communicates asynchronously with an external Python microservice over HTTP.

### HTTP Request Contract

- **Endpoint**: `POST {AI_SERVICE_URL}/api/v1/analyze`
- **Header**: `X-API-Key: <AI_SERVICE_API_KEY>`
- **Payload**: `multipart/form-data`
  - `file`: Raw document binary bytes
  - `fileName`: Original file name string
  - `mimeType`: Mime type string (e.g. `application/pdf`)

### Expected JSON Response (`200 OK`)

```json
{
  "category": "Financial Statement",
  "keywords": [
    { "keyword": "balance sheet", "score": 0.95 },
    { "keyword": "revenue", "score": 0.88 }
  ]
}
```

- **Retry Policy**: 5xx server errors and network timeouts are retried up to 3 times with backoff. 4xx errors are treated as unrecoverable errors.

---

## Build, Test & Verification Status

The Spring Boot backend is **100% operational**, compiled, and verified:

- ✅ **Build & Compilation**: Compiled cleanly using Maven (`./mvnw clean compile` / `.\mvnw.cmd clean compile`) on Java 21 & Spring Boot 3.3.5.
- ✅ **Test Verification**: Spring Boot Context Bootstrapping and JUnit test suite verified with `BUILD SUCCESS`.
- ✅ **Data Access Layer**: JPA repositories (8 tables) bootstrapped and mapped to PostgreSQL.
- ✅ **Security Integration**: Double-token authentication filter chain, BCrypt hashing, and HTTP-Only cookie handling active.
- ✅ **AI Microservice Client**: Async REST client integrated (`AiServiceClient`) for sending multipart documents to the Python worker and persisting extracted category & keyword metadata.

