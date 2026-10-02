from app.extractors.base import BaseExtractor
from app.extractors.docx_extractor import DocxExtractor
from app.extractors.pdf_extractor import PDFExtractor
from app.extractors.text_extractor import TextExtractor


class ExtractorFactory:

    PDF_MIME_TYPES = {
        "application/pdf",
    }

    DOCX_MIME_TYPES = {
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }

    TEXT_MIME_TYPES = {
        "text/plain",
        "text/markdown",
        "text/csv",
        "application/json",
        "application/xml",
        "text/xml",
        "text/html",
        "text/javascript",
        "application/javascript",
    }

    TEXT_EXTENSIONS = {
        ".txt",
        ".md",
        ".csv",
        ".json",
        ".xml",
        ".html",
        ".htm",
        ".js",
        ".ts",
        ".tsx",
        ".jsx",
        ".css",
        ".java",
        ".py",
        ".c",
        ".cpp",
        ".h",
        ".sql",
        ".yaml",
        ".yml",
    }

    @classmethod
    def get_extractor(
        cls,
        mime_type: str,
        file_name: str,
    ) -> BaseExtractor:

        mime_type = (mime_type or "").lower().strip()
        file_name = (file_name or "").lower().strip()

        if mime_type in cls.PDF_MIME_TYPES:
            return PDFExtractor()

        if mime_type in cls.DOCX_MIME_TYPES:
            return DocxExtractor()

        extension = ""

        if "." in file_name:
            extension = "." + file_name.rsplit(".", 1)[1]

        if (
            mime_type in cls.TEXT_MIME_TYPES
            or extension in cls.TEXT_EXTENSIONS
        ):
            return TextExtractor()

        raise ValueError(
            f"Unsupported file format: mimeType={mime_type}, "
            f"fileName={file_name}"
        )