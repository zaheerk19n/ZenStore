# ZenStore AI Service

A high-performance, enterprise-grade Python microservice built with **FastAPI**, **Pydantic v2**, **PyPDF / pdfplumber**, **python-docx**, and **spaCy / TF-IDF NLP Engine** for automated document text extraction, intelligent categorization, and score-based keyword extraction.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Service Architecture & Directory Structure](#service-architecture--directory-structure)
- [API Contract & Specifications](#api-contract--specifications)
- [Environment Variables](#environment-variables)
- [Setup and Installation Instructions](#setup-and-installation-instructions)
- [Development Roadmap & Tasks](#development-roadmap--tasks)

---

## Project Overview

ZenStore AI Service acts as the intelligent document analysis worker for the ZenStore ecosystem. When documents are uploaded or updated in the **Spring Boot Backend**, the backend invokes this service asynchronously to process document raw content. 

The AI service parses incoming file streams (PDFs, Word documents, text files, markdown, etc.), performs full-text extraction, normalizes text content, assigns a high-confidence document category (e.g., *Financial Statement*, *Legal Agreement*, *Resume / CV*, *Invoice / Receipt*, *Technical Documentation*, *Academic Paper*), and extracts up to 20 relevant keywords paired with numeric confidence scores (0.00 to 1.00).

---

## Key Features

1. **Multi-Format Text Extraction Pipeline**
   - Stream-based document parsing for PDF files (`PyPDF` / `pdfplumber`), Word documents (`python-docx`), and plain text/markdown/code formats.
   - Text cleaning, encoding normalization, and boilerplate removal.

2. **Smart Document Categorization Engine**
   - High-precision classification into domain categories based on semantic keyword density, pattern matching, and structural header detection.
   - Fallback classifier for uncategorized or general documents.

3. **Score-Based Keyword Tag Extraction**
   - Extract up to 20 salient keywords and multi-word keyphrases per document.
   - Confidence score calculation (0.00 to 1.00 scale) based on term frequency, inverse document frequency (TF-IDF), and part-of-speech (POS) tagging.

4. **Secure REST API & Health Monitoring**
   - Protected endpoint requiring secret API Key verification (`X-API-Key` header).
   - Instant health check endpoint (`/health`) for load balancer and backend liveness probes.
   - Comprehensive exception handling returning standard HTTP error codes (`400 Bad Request`, `401 Unauthorized`, `413 Payload Too Large`, `422 Unprocessable Entity`, `500 Internal Server Error`).

---

## Technology Stack

- **Framework**: Python 3.11+, FastAPI (`fastapi` ^0.110.0), Uvicorn (`uvicorn` ^0.28.0)
- **Data Validation & Settings**: Pydantic v2 (`pydantic` ^2.6.0), Pydantic-Settings (`pydantic-settings` ^2.2.0)
- **Document Extractors**: PyPDF (`pypdf` ^4.1.0), pdfplumber (`pdfplumber` ^0.11.0), python-docx (`python-docx` ^1.1.0)
- **NLP & Keyword Extraction**: spaCy (`spacy` ^3.7.0), scikit-learn (`scikit-learn` ^1.4.0), NLTK (`nltk` ^3.8.0)
- **Multipart Data Handling**: `python-multipart` (^0.0.9)
- **Testing & Tooling**: Pytest (`pytest` ^8.0.0), HTTPX (`httpx` ^0.27.0), Black / Ruff
- **Containerization**: Docker, Docker Compose

---

## Service Architecture & Directory Structure

The project follows a clean, layered architecture separating HTTP routing, service logic, text extractors, and NLP engines:

```
ai-service/
├── app/
│   ├── api/
│   │   ├── dependencies/
│   │   │   └── security.py        # API key validation dependency
│   │   ├── v1/
│   │   │   ├── analyze.py         # POST /api/v1/analyze endpoint
│   │   │   └── health.py          # GET /health liveness probe
│   │   └── router.py              # API versioned router aggregator
│   ├── core/
│   │   ├── config.py              # Pydantic environment configuration
│   │   ├── exceptions.py          # Custom domain exceptions & handlers
│   │   └── logging.py             # Structured log configuration
│   ├── extractors/
│   │   ├── base.py                # Abstract base text extractor interface
│   │   ├── docx_extractor.py      # Word document text parser
│   │   ├── pdf_extractor.py       # PDF file text parser
│   │   └── text_extractor.py      # Plain text & code file parser
│   ├── nlp/
│   │   ├── categorizer.py         # Category classification engine
│   │   └── keyword_extractor.py   # TF-IDF / NLP score-based keyword generator
│   ├── schemas/
│   │   ├── analysis.py            # Pydantic response models (AnalysisResponse, KeywordScore)
│   │   └── health.py              # Health response model
│   └── main.py                    # FastAPI application initialization & middleware
├── tests/
│   ├── test_analyze.py            # Integration tests for document analysis endpoint
│   ├── test_extractors.py         # Unit tests for text extractors
│   └── test_nlp.py                # Unit tests for categorization and keyword scoring
├── .env.example                   # Sample environment configuration file
├── .gitignore                     # Git ignore file
├── Dockerfile                     # Container definition file
├── docker-compose.yml             # Docker Compose orchestration
├── requirements.txt               # Python package dependencies
├── TASKS.md                       # Phase-by-phase development roadmap
└── README.md                      # Service documentation
```

---

## API Contract & Specifications

### 1. Health Check

- **Endpoint**: `GET /health`
- **Auth**: None required

#### Sample Response (`200 OK`)
```json
{
  "status": "ok",
  "service": "zenstore-ai-service",
  "version": "1.0.0"
}
```

---

### 2. Document Analysis Endpoint

- **Endpoint**: `POST /api/v1/analyze`
- **Auth Header**: `X-API-Key: <AI_SERVICE_API_KEY>`
- **Content-Type**: `multipart/form-data`

#### Request Form Parameters
| Parameter | Type | Description | Required |
| :--- | :--- | :--- | :--- |
| `file` | File (`binary`) | Raw binary stream of the document | **Yes** |
| `fileName` | String | Original name of the uploaded file (e.g. `Q3_Financial_Report.pdf`) | **Yes** |
| `mimeType` | String | MIME type string (e.g. `application/pdf`, `text/plain`) | **Yes** |

#### Expected Response (`200 OK`)
```json
{
  "category": "Financial Statement",
  "keywords": [
    {
      "keyword": "balance sheet",
      "score": 0.95
    },
    {
      "keyword": "quarterly revenue",
      "score": 0.88
    },
    {
      "keyword": "operating expenses",
      "score": 0.82
    },
    {
      "keyword": "net profit",
      "score": 0.79
    }
  ]
}
```

#### Error Responses
- `401 Unauthorized`: Invalid or missing `X-API-Key` header.
- `400 Bad Request`: Empty file payload or unsupported file format.
- `413 Payload Too Large`: Exceeds `MAX_FILE_SIZE_MB`.
- `422 Unprocessable Entity`: Corrupted file or unreadable text binary.

---

## Environment Variables

Configuration is loaded from environment variables or a local `.env` file:

| Environment Variable | Description | Default Value | Required |
| :--- | :--- | :--- | :--- |
| `HOST` | Server bind host address | `0.0.0.0` | No |
| `PORT` | Server bind port | `8000` | No |
| `AI_SERVICE_API_KEY` | Secret key validated in `X-API-Key` header | `dev-only-change-me` | **Yes (in Prod)** |
| `MAX_FILE_SIZE_MB` | Maximum allowed upload size in megabytes | `10` | No |
| `SPACY_MODEL` | spaCy NLP language model name | `en_core_web_sm` | No |
| `LOG_LEVEL` | Logging level (`DEBUG`, `INFO`, `WARNING`, `ERROR`) | `INFO` | No |

---

## Setup and Installation Instructions

### Prerequisites

- **Python**: `v3.11` or higher
- **pip** and **virtualenv**
- (Optional) **Docker** and **Docker Compose**

### Step-by-Step Local Setup

1. **Navigate to the `ai-service` directory**:
   ```bash
   cd ai-service
   ```

2. **Create and activate a Python virtual environment**:
   - On Linux/macOS:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
   - On Windows (PowerShell):
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Download spaCy language model** (if required by NLP module):
   ```bash
   python -m spacy download en_core_web_sm
   ```

5. **Create `.env` configuration file**:
   ```bash
   cp .env.example .env
   ```

6. **Start FastAPI development server**:
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```
   The service will be live at `http://localhost:8000`. API interactive documentation will be available at `http://localhost:8000/docs`.

7. **Run Unit & Integration Tests**:
   ```bash
   pytest -v
   ```

### Docker Setup

To run using Docker:
```bash
docker compose up --build -d
```

---

## Development Roadmap & Tasks

For detailed step-by-step implementation tasks, see [TASKS.md](file:///d:/CODE/ZenStore/ai-service/TASKS.md).
