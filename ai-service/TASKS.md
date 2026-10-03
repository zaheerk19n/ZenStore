# ZenStore AI Service - Task Breakdown & Development Roadmap

This document details the phase-by-phase development roadmap for the **ZenStore Python AI Service**, responsible for document text extraction, domain categorization, and score-based keyword extraction serving both backend and frontend requirements.

---

## Current Status Summary

| Area | Status | Details |
| :--- | :---: | :--- |
| **Service Scaffolding & Config** | ✅ Done | FastAPI app initialized in `main.py`, Pydantic settings in `config.py`, structured logging in `logging.py` |
| **API Key Security Middleware** | ✅ Done | `verify_api_key` dependency implemented in `security.py` — validates `X-API-Key` header, returns `401` on failure |
| **Health Check Endpoint (`GET /health`)** | ✅ Done | `GET /health` returning `{status, service, version}` — no auth required |
| **Analyze Endpoint (`POST /api/v1/analyze`)** | ✅ Done | Endpoint fully implemented with authentication, payload validation, extraction, categorization, keyword scoring, and backend contract compliance |
| **Document Text Extraction Pipeline** | ✅ Done | `BaseExtractor`, `ExtractorFactory`, `PDFExtractor` (pypdf), `DocxExtractor` (python-docx), and `TextExtractor` all implemented |
| **Document Categorization Engine** | ✅ Done | `DocumentCategorizer` implemented in `app/nlp/categorizer.py` supporting rule-based and term-density classification across 7 domain categories |
| **Score-Based Keyword Generator** | ✅ Done | `KeywordExtractor` implemented in `app/nlp/keyword_extractor.py` using TF-IDF (`scikit-learn`) producing up to 20 score-ranked tags |
| **Pydantic Schemas (`AnalysisResponse`)** | ✅ Done | `KeywordResult` and `AnalysisResponse` models defined in `app/schemas/analysis.py` |
| **Automated Testing & Containerization** | ✅ Done | 24 pytest unit/integration tests passing in `test_extractors.py`, `test_categorizer.py`, `test_keyword_extractor.py`, and `test_analyze.py`; slim `Dockerfile` ready |

---

## Detailed Task Roadmap (Phase-Wise Order)

```
+-------------------------------------------------------------------------------+
| PHASE 1: Service Scaffolding, FastAPI Setup & Security Middleware             | ✅ DONE
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 2: Document Text Extraction Pipeline                                    | ✅ DONE
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 3: AI Document Categorization Engine                                    | ✅ DONE
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 4: Score-Based Keyword & Tag Extraction Engine                         | ✅ DONE
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 5: Analysis Endpoint & Backend Integration Contract                     | ✅ DONE
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
| PHASE 6: Automated Testing, Containerization & Production Deployment         | ✅ DONE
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

---

### Phase 2: Document Text Extraction Pipeline

> **Goal**: Build modular extractors to parse raw binary document streams into clean, normalized text for AI analysis.

- [x] **Task 2.1: Abstract Extractor Base & Factory** ✅
  - `BaseExtractor` ABC defined in `app/extractors/base.py` with `extract_text(content: bytes) -> str` abstract method.
  - `ExtractorFactory` implemented in `app/extractors/factory.py` — routes by MIME type with filename extension fallback for PDF, DOCX, and all text/code formats.

- [x] **Task 2.2: PDF Text Extractor** ✅
  - `PDFExtractor` implemented in `app/extractors/pdf_extractor.py` using `pypdf`.
  - Handles multi-page extraction, encrypted PDF detection (attempts blank password decrypt), and empty page skips.

- [x] **Task 2.3: Word DOCX Document Extractor** ✅
  - `DocxExtractor` implemented in `app/extractors/docx_extractor.py` using `python-docx`.
  - Extracts paragraphs, headings, and table cells (pipe-delimited rows) in document order.

- [x] **Task 2.4: Plain Text & Code Extractor** ✅
  - `TextExtractor` implemented in `app/extractors/text_extractor.py` — tries UTF-8, ASCII, and ISO-8859-1 encodings in order; strips null bytes and whitespace.

---

### Phase 3: AI Document Categorization Engine

> **Goal**: Classify extracted text into predefined domain categories with high precision.

- [x] **Task 3.1: Category Taxonomy & Pattern Definitions** ✅
  - Defined supported category domain taxonomy: `Financial Statement`, `Legal Agreement`, `Resume`, `Invoice`, `Technical Documentation`, `Academic Paper`, `General Document`.
  - Configured category keyword weighting dictionaries and regex normalization in `app/nlp/categorizer.py`.

- [x] **Task 3.2: Semantic & Term-Density Classifier** ✅
  - Implemented `DocumentCategorizer.categorize_with_confidence` calculating weighted term-density scores across document text.
  - Returns best matching category along with calculated numeric confidence score.

- [x] **Task 3.3: Category Fallback & Confidence Assignment** ✅
  - Automatically falls back to `General Document` when text is empty, whitespace-only, or no keyword matches are triggered.

---

### Phase 4: Score-Based Keyword & Tag Extraction Engine

> **Goal**: Extract up to 20 key terms and multi-word phrases with normalized confidence scores (0.00 to 1.00).

- [x] **Task 4.1: NLP Text Preprocessing & Cleaning** ✅
  - Implemented text cleaning and normalization regexes in `app/nlp/keyword_extractor.py` to strip punctuation and non-alphanumeric noise.

- [x] **Task 4.2: TF-IDF & Keyphrase Scoring Algorithm** ✅
  - Implemented TF-IDF vectorization via `scikit-learn` (`TfidfVectorizer`) to rank term salience.
  - Calculated normalized TF-IDF scores rounded to 4 decimal places.

- [x] **Task 4.3: Top 20 Keyword Selector & Deduplication** ✅
  - Filtered out stop words, empty tokens, and zero-score terms.
  - Sorted keywords in descending order of TF-IDF score and capped output to a maximum of 20 items.

---

### Phase 5: Analysis Endpoint & Backend Integration Contract

> **Goal**: Connect extraction, categorization, and keyword modules to expose `POST /api/v1/analyze` strictly adhering to backend contract.

- [x] **Task 5.1: Pydantic Schema Definitions** ✅
  - Created `KeywordResult` schema (`keyword: str`, `score: float`).
  - Created `AnalysisResponse` schema (`category: str`, `keywords: List[KeywordResult]`).

- [x] **Task 5.2: Endpoint Controller Implementation (`POST /api/v1/analyze`)** ✅
  - Accepts `multipart/form-data` with `file: UploadFile`, `fileName: str`, `mimeType: str`.
  - Enforces `MAX_FILE_SIZE_MB` upload limit returning `413 Payload Too Large` when exceeded.
  - Validates `X-API-Key` header and invokes `ExtractorFactory`, `DocumentCategorizer`, and `KeywordExtractor`.
  - Returns JSON payload matching backend contract:
    ```json
    {
      "category": "Financial Statement",
      "keywords": [
        { "keyword": "balance sheet", "score": 0.95 },
        { "keyword": "revenue", "score": 0.88 }
      ]
    }
    ```

- [x] **Task 5.3: Error Handling & Edge Cases** ✅
  - Catches unreadable or invalid documents returning `400 Bad Request`.
  - Catches oversized files returning `413 Payload Too Large`.
  - Catches authentication failures returning `401 Unauthorized`.
  - Handles unexpected internal exceptions returning `500 Internal Server Error`.

---

### Phase 6: Automated Testing, Containerization & Production Deployment

> **Goal**: Validate service functionality, achieve high test coverage, and enable containerized deployment.

- [x] **Task 6.1: Unit & Integration Test Suite** ✅
  - Implemented 24 comprehensive pytest tests:
    - `tests/test_extractors.py`: PDF, DOCX, and TXT parsing tests (5 tests).
    - `tests/test_categorizer.py`: Domain categorization, confidence, and fallback tests (9 tests).
    - `tests/test_keyword_extractor.py`: TF-IDF scoring, stop words, and top 20 cap tests (6 tests).
    - `tests/test_analyze.py`: End-to-end API integration tests for `POST /api/v1/analyze` and `GET /health` (4 tests).

- [x] **Task 6.2: Docker Containerization** ✅
  - Created lightweight `Dockerfile` based on `python:3.14-slim` with Uvicorn server entrypoint.

---

## Phase Execution Dependencies Matrix

| Phase | Depends On | Unlocks | Status |
| :--- | :--- | :--- | :---: |
| **Phase 1: Service Scaffolding & Auth** | Pre-requisite | All subsequent phases | ✅ Done |
| **Phase 2: Text Extraction Pipeline** | Phase 1 | NLP analysis (Phase 3 & 4) | ✅ Done |
| **Phase 3: Categorization Engine** | Phase 2 | Full endpoint response (Phase 5) | ✅ Done |
| **Phase 4: Keyword Extraction Engine** | Phase 2 | Full endpoint response (Phase 5) | ✅ Done |
| **Phase 5: Analysis API Endpoint** | Phase 1, 2, 3, 4 | Backend integration & testing | ✅ Done |
| **Phase 6: Testing & Containerization** | Phase 5 | Production readiness | ✅ Done |

