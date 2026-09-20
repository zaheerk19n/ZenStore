# ZenStore Backend

Spring Boot 3.3 / Java 21 / PostgreSQL / Spring Security + JWT / Cloudinary.

Phase 1: auth. Phase 2: documents. Phase 3: sharing. Phase 4: AI integration (Spring side).

## Run

    docker compose up -d          # PostgreSQL on :5432
    mvn spring-boot:run           # API on :8080

Config lives in `src/main/resources/application.yml`; override with env vars or a local `.env`
file (copy `.env.example`; `.env` is git-ignored). Generate a real JWT secret with `openssl rand -base64 32`.

## Cloudinary setup

1. Create a free account at cloudinary.com and open the Dashboard.
2. Put the cloud name, API key and API secret in `.env`.
3. Restart. Without them the app starts, but file operations return 503.

If PDF or ZIP downloads fail with a 502, enable delivery of PDF and ZIP files in
Cloudinary Console > Settings > Security (new accounts restrict it).

## Endpoints (all except /api/auth/** need `Authorization: Bearer <accessToken>`)

### Auth
| Method | Path                | Notes                                     |
|--------|---------------------|-------------------------------------------|
| POST   | /api/auth/register  | returns access token, sets refresh cookie |
| POST   | /api/auth/login     | same                                      |
| POST   | /api/auth/refresh   | uses refresh cookie, rotates it           |
| POST   | /api/auth/logout    | revokes token, clears cookie              |
| GET    | /api/users/me       | current user                              |

### Documents
| Method | Path                          | Who        | Notes                                       |
|--------|-------------------------------|------------|---------------------------------------------|
| POST   | /api/documents                | any user   | multipart, field `file`                     |
| GET    | /api/documents                | any user   | your own docs; `?q=&page=&size=`            |
| GET    | /api/documents/{id}           | viewer+    | metadata incl. `category`, `keywords`, `status`, `myRole` |
| PATCH  | /api/documents/{id}           | editor+    | rename, body `{"name": "..."}`              |
| PUT    | /api/documents/{id}/content   | editor+    | replace file (same type only)               |
| GET    | /api/documents/{id}/content   | viewer+    | stream file; `?download=true` forces save   |
| POST   | /api/documents/{id}/reprocess | editor+    | re-run AI categorization (202)              |
| DELETE | /api/documents/{id}           | owner      | removes shares, keywords, row and file      |

### Sharing
| Method | Path                                 | Who     | Notes                                               |
|--------|--------------------------------------|---------|-----------------------------------------------------|
| GET    | /api/documents/shared-with-me        | any user| `?page=&size=`, newest share first                  |
| GET    | /api/documents/{id}/shares           | owner   | who has access                                      |
| POST   | /api/documents/{id}/shares           | owner   | `{"email": "...", "role": "VIEWER"\|"EDITOR"}`; re-sharing updates the role |
| PATCH  | /api/documents/{id}/shares/{userId}  | owner   | `{"role": "..."}`                                   |
| DELETE | /api/documents/{id}/shares/{userId}  | owner, or the user themselves ("leave") | |

Roles: VIEWER can view and download. EDITOR can also rename, replace the file and re-run AI.
Only the OWNER can delete, share and change sharing. A user with no access gets 404 (as if the
document did not exist); a user with too little access gets 403.

## AI categorization (Phase 4)

Disabled by default so the backend works on its own. To enable, run the Python service and set
`AI_ENABLED=true`, `AI_SERVICE_URL`, and `AI_SERVICE_API_KEY`.

After an upload (or a file replacement) the document has `status: PROCESSING` and the request
returns immediately. A background pool sends the file to the Python service; when it answers, the
document becomes `READY` with `category` and `keywords`, or `FAILED` (retry with
`POST /api/documents/{id}/reprocess`). The frontend can poll `GET /api/documents/{id}` while
the status is PROCESSING. Documents left in PROCESSING by a restart are re-queued on startup.

### Contract the Python service must implement

    POST {AI_SERVICE_URL}/api/v1/analyze
    Header:  X-API-Key: <AI_SERVICE_API_KEY>      (reject with 401 if wrong)
    Body:    multipart/form-data
               file      the document bytes
               fileName  original file name (UTF-8)
               mimeType  e.g. application/pdf
    200:     {"category": "Invoice",
              "keywords": [{"keyword": "payment terms", "score": 0.83}, ...]}

- 4xx from the service = permanent failure, not retried. 5xx and connection errors are retried up to
  `max-attempts` times with a growing delay.
- Unreadable or unsupported content should still return 200 with a fallback category (e.g. "Other")
  and empty keywords, so the document does not end up FAILED.
- At most 20 keywords per document are stored, with length limited to 100 characters.

## Try it

    curl -i -c jar.txt -X POST localhost:8080/api/auth/register \
      -H 'Content-Type: application/json' \
      -d '{"name":"Ada","email":"ada@example.com","password":"password123"}'

    TOKEN=<accessToken>
    curl -X POST localhost:8080/api/documents -H "Authorization: Bearer $TOKEN" -F "file=@./report.pdf"

    # share with another registered user
    curl -X POST localhost:8080/api/documents/<id>/shares -H "Authorization: Bearer $TOKEN" \
      -H 'Content-Type: application/json' -d '{"email":"bob@example.com","role":"VIEWER"}'

    # as bob
    curl localhost:8080/api/documents/shared-with-me -H "Authorization: Bearer $BOB_TOKEN"

Frontend note: `<img>`/`<iframe>` cannot send an Authorization header, so load files with `fetch`
plus the Bearer token, then use `URL.createObjectURL(blob)` for previews.
