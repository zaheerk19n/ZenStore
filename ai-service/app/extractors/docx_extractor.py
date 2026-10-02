from io import BytesIO

from docx import Document

from app.extractors.base import BaseExtractor


class DocxExtractor(BaseExtractor):

    def extract_text(self, content: bytes) -> str:
        if not content:
            raise ValueError("DOCX content is empty")

        try:
            document = Document(BytesIO(content))
            parts = []

            # Paragraphs and headings
            for paragraph in document.paragraphs:
                text = paragraph.text.strip()

                if text:
                    parts.append(text)

            # Tables
            for table in document.tables:
                for row in table.rows:
                    cells = []

                    for cell in row.cells:
                        text = cell.text.strip()

                        if text:
                            cells.append(text)

                    if cells:
                        parts.append(" | ".join(cells))

            result = "\n".join(parts).strip()

            if not result:
                raise ValueError("No readable text found in DOCX")

            return result

        except ValueError:
            raise
        except Exception as exc:
            raise ValueError("Unable to read DOCX document") from exc