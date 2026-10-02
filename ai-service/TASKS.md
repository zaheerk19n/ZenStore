# ZenStore AI Service - Task Breakdown & Development Roadmap

This document details the phase-by-phase development roadmap for the **ZenStore Python AI Service**, responsible for document text extraction, domain categorization, and score-based keyword extraction serving both backend and frontend requirements.

---

## Current Status Summary

| Area | Status | Details |
| :--- | :---: | :--- |
| **Service Scaffolding & Config** | ✅ Done | FastAPI app initialized in `main.py`, Pydantic settings in `config.py`, structured logging in `logging.py` |
| **API Key Security Middleware** | ✅ Done | `verify_api_key` dependency implemented in `security.py` — validates `X-API-Key` header, returns `401` on failure |
| **Health Check Endpoint (`GET /health`)** | ✅ Done | `GET /health` returning `{status, service, version}` — no auth required |
| **Analyze Endpoint (stub)** | 🔄 In Progress | Route registered at `POST /api/v1/analyze` with security dependency, but returns placeholder — no real logic yet |
| **Document Text Extraction Pipeline** | ❌ Pending | PDF (`pypdf`/`pdfplumber`), DOCX (`python-docx`), and plain text stream extractors |
| **Document Categorization Engine** | ❌ Pending | Rule-based & semantic classifier for document domains (Financial, Legal, Resume, Invoice, etc.) |
| **Score-Based Keyword Generator** | ❌ Pending | NLP/TF-IDF keyword extraction producing up to 20 scored tags (0.00 - 1.00) |
| **Pydantic Schemas (`AnalysisResponse`)** | ❌ Pending | `KeywordScore` and `AnalysisResponse` models not yet created (`analysis.py` missing) |
| **Automated Testing & Containerization** | ❌ Pending | `tests/` directory is empty — no Pytest suite, Dockerfile, or docker-compose yet |

---

## Detailed Task Roadmap (Phase-Wise Order)

```
+-------------------------------------------------------------------------------+
| PHASE 1: Service Scaffolding, FastAPI Setup & Security Middleware             | 🔄 IN PROGRESS
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 2: Document Text Extraction Pipeline                                    | ❌ PENDING
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 3: AI Document Categorization Engine                                    | ❌ PENDING
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 4: Score-Based Keyword & Tag Extraction Engine                         | ❌ PENDING
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 5: Analysis Endpoint & Backend Integration Contract                     | ❌ PENDING
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 6: Automated Testing, Containerization & Production Deployment         | ❌ PENDING
+-------------------------------------------------------------------------------+
```

---

### Phase 1: Service Scaffolding, FastAPI Setup & Security Middleware

> **Goal**: Establish a robust FastAPI application structure with environment variable management, CORS policies, structured logging, and API Key authentication.

- [x] **Task 1.1: Project Setup & Dependency Configuration** ✅
  - `requirements.txt` exists with all required dependencies.
  - `app/core/config.py` implemented using Pydantic `BaseSettings` — parses all env vars (`PORT`, `HOST`, `AI_SERVICE_API_KEY`, `MAX_FILE_SIZE_MB`, `LOG_LEVEL`, `SPACY_MODEL`).
  - Structured logging configured in `app/core/logging.py`.
  - FastAPI app initialized in `app/main.py` with router and config wired up.

- [x] **Task 1.2: API Key Security Middleware** ✅
  - `app/api/dependencies/security.py` created with `verify_api_key` async dependency.
  - Validates `X-API-Key` header against `AI_SERVICE_API_KEY`; raises `HTTP 401` on mismatch/missing.

- [x] **Task 1.3: Health Check & Liveness Endpoint** ✅
  - `GET /health` implemented in `app/api/v1/health.py` returning `{status, service, version}`.
  - `HealthResponse` Pydantic schema defined in `app/schemas/health.py`.
  - Endpoint has no API key requirement.
  - ⚠️ **Note**: `app/core/exceptions.py` exists but is empty — custom exception handlers not yet registered on the app.

---

### Phase 2: Document Text Extraction Pipeline

> **Goal**: Build modular extractors to parse raw binary document streams into clean, normalized text for AI analysis.

- [ ] **Task 2.1: Abstract Extractor Base & Factory**
  - Define `BaseExtractor` interface in `app/extractors/base.py` with `extract_text(content: bytes) -> str` signature.
  - Build `ExtractorFactory` in `app/extractors/factory.py` to route incoming files based on `mimeType` and `fileName`.

- [ ] **Task 2.2: PDF Text Extractor**
  - Implement `PDFExtractor` in `app/extractors/pdf_extractor.py` using `pypdf` / `pdfplumber`.
  - Handle multi-page extraction, encrypted PDF detection, and empty page skips.

- [ ] **Task 2.3: Word DOCX Document Extractor**
  - Implement `DocxExtractor` in `app/extractors/docx_extractor.py` using `python-docx`.
  - Extract text from paragraphs, headings, and table cells while preserving section order.

- [ ] **Task 2.4: Plain Text & Code Extractor**
  - Implement `TextExtractor` in `app/extractors/text_extractor.py` supporting UTF-8, ASCII, and ISO-8859-1 encodings for plain text, markdown, CSV, JSON, and source code files.

---

### Phase 3: AI Document Categorization Engine

> **Goal**: Classify extracted text into predefined domain categories with high precision.

- [ ] **Task 3.1: Category Taxonomy & Pattern Definitions**
  - Define supported category enum/constants: `Financial Statement`, `Legal Agreement`, `Resume / CV`, `Invoice / Receipt`, `Technical Documentation`, `Academic Paper`, `General Document`.
  - Create category signature patterns (regex, header patterns, domain-specific terminology maps) in `app/nlp/categorizer.py`.

- [ ] **Task 3.2: Semantic & Term-Density Classifier**
  - Implement categorization engine calculating normalized category probability scores across document text.
  - Incorporate document structure signals (e.g., presence of financial balance sheet terms vs legal jurisdiction clauses).

- [ ] **Task 3.3: Category Fallback & Confidence Assignment**
  - Fall back gracefully to `General Document` when maximum category confidence is below threshold (e.g., < 0.30).

---

### Phase 4: Score-Based Keyword & Tag Extraction Engine

> **Goal**: Extract up to 20 key terms and multi-word phrases with normalized confidence scores (0.00 to 1.00).

- [ ] **Task 4.1: NLP Text Preprocessing & POS Tagging**
  - Implement NLP pipeline in `app/nlp/keyword_extractor.py` using `spaCy` / `NLTK`.
  - Perform tokenization, stopword removal, lemmatization, and Part-of-Speech (POS) filtering (focusing on Nouns, Proper Nouns, and Adjective-Noun phrases).

- [ ] **Task 4.2: TF-IDF & Keyphrase Scoring Algorithm**
  - Implement TF-IDF vectorization (`scikit-learn`) or KeyBERT/YAKE phrase scoring to calculate term salience.
  - Scale confidence scores into a normalized `0.00` – `1.00` range.

- [ ] **Task 4.3: Top 20 Keyword Selector & Deduplication**
  - Filter out duplicate terms, sub-phrase overlaps, and low-confidence tags.
  - Sort keywords in descending order of score and cap results at a maximum of 20 items.

---

### Phase 5: Analysis Endpoint & Backend Integration Contract

> **Goal**: Connect extraction, categorization, and keyword modules to expose `POST /api/v1/analyze` strictly adhering to backend contract.

- [ ] **Task 5.1: Pydantic Schema Definitions**
  - Create `KeywordScore` schema (`keyword: str`, `score: float`).
  - Create `AnalysisResponse` schema (`category: str`, `keywords: List[KeywordScore]`).

- [ ] **Task 5.2: Endpoint Controller Implementation (`POST /api/v1/analyze`)**
  - Accept `multipart/form-data` with `file: UploadFile`, `fileName: str`, `mimeType: str`.
  - Enforce `MAX_FILE_SIZE_MB` upload limit.
  - Invoke `ExtractorFactory`, `Categorizer`, and `KeywordExtractor`.
  - Return JSON payload matching backend contract:
    ```json
    {
      "category": "Financial Statement",
      "keywords": [
        { "keyword": "balance sheet", "score": 0.95 },
        { "keyword": "revenue", "score": 0.88 }
      ]
    }
    ```

- [ ] **Task 5.3: Error Handling & Edge Cases**
  - Catch unreadable or empty documents and return `422 Unprocessable Entity`.
  - Catch oversized files and return `413 Payload Too Large`.
  - Handle unexpected internal errors gracefully returning `500 Internal Server Error`.

---

### Phase 6: Automated Testing, Containerization & Production Deployment

> **Goal**: Validate service functionality, achieve high test coverage, and enable containerized deployment.

- [ ] **Task 6.1: Extractor & NLP Unit Tests**
  - Write unit tests in `tests/test_extractors.py` testing PDF, DOCX, and TXT parsing with sample test files.
  - Write unit tests in `tests/test_nlp.py` verifying categorization precision and keyword score normalization.

- [ ] **Task 6.2: End-to-End API Integration Tests**
  - Write integration tests in `tests/test_analyze.py` using `httpx.AsyncClient` to test `POST /api/v1/analyze` and `GET /health`.

- [ ] **Task 6.3: Docker & Docker Compose Configuration**
  - Create optimized multi-stage `Dockerfile` with Python 3.11 slim runtime.
  - Create `docker-compose.yml` linking AI service with ZenStore backend environment.

---

## Phase Execution Dependencies Matrix

| Phase | Depends On | Unlocks | Status |
| :--- | :--- | :--- | :---: |
| **Phase 1: Service Scaffolding & Auth** | Pre-requisite | All subsequent phases | 🔄 In Progress |
| **Phase 2: Text Extraction Pipeline** | Phase 1 | NLP analysis (Phase 3 & 4) | ❌ Pending |
| **Phase 3: Categorization Engine** | Phase 2 | Full endpoint response (Phase 5) | ❌ Pending |
| **Phase 4: Keyword Extraction Engine** | Phase 2 | Full endpoint response (Phase 5) | ❌ Pending |
| **Phase 5: Analysis API Endpoint** | Phase 1, 2, 3, 4 | Backend integration & testing | ❌ Pending |
| **Phase 6: Testing & Containerization** | Phase 5 | Production readiness | ❌ Pending |
