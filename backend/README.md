# ZenStore Backend (Phase 1: Auth, Phase 2: Documents)

Spring Boot 3.3 / Java 21 / PostgreSQL / Spring Security + JWT.

## Run

    docker compose up -d          # PostgreSQL on :5432
    mvn spring-boot:run           # API on :8080

Config lives in `src/main/resources/application.yml`; override with env vars
(`DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `CORS_ORIGINS`, `COOKIE_SECURE`).
Generate a real secret with: `openssl rand -base64 32`

## Cloudinary setup

1. Create a free account at cloudinary.com and open the Dashboard.
2. Copy `.env.example` to `.env` and fill in cloud name, API key and API secret
   (or set them as environment variables). `.env` is git-ignored.
3. Restart the app. Without these values, the app starts but file operations return 503.

If PDF or ZIP downloads fail with a 502, check Cloudinary Console > Settings > Security and
enable delivery of PDF and ZIP files (new accounts have it restricted).

## Endpoints

| Method | Path                 | Auth            | Notes                                        |
|--------|----------------------|-----------------|----------------------------------------------|
| POST   | /api/auth/register   | public          | returns access token, sets refresh cookie    |
| POST   | /api/auth/login      | public          | same                                         |
| POST   | /api/auth/refresh    | refresh cookie  | rotates refresh token, returns new access    |
| POST   | /api/auth/logout     | refresh cookie  | revokes token, clears cookie                 |
| GET    | /api/users/me        | Bearer token    | current user                                 |
| POST   | /api/documents       | Bearer token    | multipart upload, field `file`               |
| GET    | /api/documents       | Bearer token    | `?q=&page=&size=` (name search, newest first)|
| GET    | /api/documents/{id}  | Bearer token    | metadata                                     |
| PATCH  | /api/documents/{id}  | Bearer token    | rename, body `{"name": "..."}`               |
| PUT    | /api/documents/{id}/content | Bearer token | replace file (must be same type)        |
| GET    | /api/documents/{id}/content | Bearer token | stream file; `?download=true` forces save|
| DELETE | /api/documents/{id}  | Bearer token    | deletes DB row and Cloudinary asset          |

## Try it

    curl -i -c jar.txt -X POST localhost:8080/api/auth/register \
      -H 'Content-Type: application/json' \
      -d '{"name":"Ada","email":"ada@example.com","password":"password123"}'

    curl localhost:8080/api/users/me -H "Authorization: Bearer <accessToken>"

    curl -i -b jar.txt -c jar.txt -X POST localhost:8080/api/auth/refresh

    # documents
    curl -X POST localhost:8080/api/documents -H "Authorization: Bearer <accessToken>" -F "file=@./report.pdf"
    curl "localhost:8080/api/documents?q=report" -H "Authorization: Bearer <accessToken>"
    curl -OJ localhost:8080/api/documents/<id>/content?download=true -H "Authorization: Bearer <accessToken>"
    curl -X PATCH localhost:8080/api/documents/<id> -H "Authorization: Bearer <accessToken>" \
      -H 'Content-Type: application/json' -d '{"name":"Q3 report.pdf"}'
    curl -X DELETE localhost:8080/api/documents/<id> -H "Authorization: Bearer <accessToken>"

Note for the frontend: `<img>`/`<iframe>` cannot send an Authorization header, so load files with
`fetch` + the Bearer token, then use `URL.createObjectURL(blob)` for previews.
