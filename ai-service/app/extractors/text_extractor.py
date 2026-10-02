from app.extractors.base import BaseExtractor


class TextExtractor(BaseExtractor):

    ENCODINGS = (
        "utf-8",
        "ascii",
        "iso-8859-1",
    )

    def extract_text(self, content: bytes) -> str:
        if not content:
            raise ValueError("Text content is empty")

        for encoding in self.ENCODINGS:
            try:
                text = content.decode(encoding)

                text = text.replace("\x00", "")
                text = text.strip()

                if text:
                    return text

            except UnicodeDecodeError:
                continue

        raise ValueError("Unable to decode text content")