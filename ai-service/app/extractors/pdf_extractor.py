from io import BytesIO

from pypdf import PdfReader

from app.extractors.base import BaseExtractor


class PDFExtractor(BaseExtractor):

    def extract_text(self, content: bytes) -> str:
        if not content:
            raise ValueError("PDF content is empty")

        try:
            reader = PdfReader(BytesIO(content))

            if reader.is_encrypted:
                try:
                    reader.decrypt("")
                except Exception as exc:
                    raise ValueError("Encrypted PDF cannot be processed") from exc

            pages = []

            for page in reader.pages:
                try:
                    text = page.extract_text()

                    if text and text.strip():
                        pages.append(text.strip())

                except Exception:
                    continue

            result = "\n\n".join(pages).strip()

            if not result:
                raise ValueError("No readable text found in PDF")

            return result

        except ValueError:
            raise
        except Exception as exc:
            raise ValueError("Unable to read PDF document") from exc