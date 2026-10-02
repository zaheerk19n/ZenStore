from fastapi import APIRouter, File, Form, Header, HTTPException, UploadFile, status

from app.core.config import get_settings
from app.extractors.factory import ExtractorFactory
from app.nlp.categorizer import DocumentCategorizer
from app.nlp.keyword_extractor import KeywordExtractor
from app.schemas.analysis import AnalysisResponse

router = APIRouter()

settings = get_settings()

categorizer = DocumentCategorizer()
keyword_extractor = KeywordExtractor()


@router.post(
    "/analyze",
    response_model=AnalysisResponse,
)
async def analyze_document(
    file: UploadFile = File(...),
    fileName: str = Form(...),
    mimeType: str = Form(...),
    x_api_key: str | None = Header(default=None),
):
    if not x_api_key or x_api_key != settings.ai_service_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key",
        )

    content = await file.read()

    max_size = settings.max_file_size_mb * 1024 * 1024

    if len(content) > max_size:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum size of {settings.max_file_size_mb} MB",
        )

    try:
        extractor = ExtractorFactory.get_extractor(
            mime_type=mimeType,
            file_name=fileName,
        )

        text = extractor.extract_text(content)

        category = categorizer.categorize(text)

        keywords = keyword_extractor.extract(text)

        return AnalysisResponse(
            category=category,
            keywords=keywords,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Document analysis failed",
        ) from exc