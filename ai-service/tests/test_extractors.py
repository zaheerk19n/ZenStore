from io import BytesIO

from docx import Document
from reportlab.pdfgen import canvas

from app.extractors.docx_extractor import DocxExtractor
from app.extractors.pdf_extractor import PDFExtractor
from app.extractors.text_extractor import TextExtractor


def create_pdf(content: str) -> bytes:
    buffer = BytesIO()

    pdf = canvas.Canvas(buffer)
    pdf.drawString(100, 750, content)
    pdf.save()

    return buffer.getvalue()


def create_docx(content: str) -> bytes:
    buffer = BytesIO()

    document = Document()
    document.add_paragraph(content)
    document.save(buffer)

    return buffer.getvalue()


def test_text_extractor_utf8():
    content = "ZenStore document management system."

    result = TextExtractor().extract_text(content.encode("utf-8"))

    assert result == content


def test_text_extractor_empty_content():
    try:
        TextExtractor().extract_text(b"")
        assert False
    except ValueError as exc:
        assert "empty" in str(exc).lower()


def test_pdf_extractor():
    content = "ZenStore Financial Statement"

    pdf_bytes = create_pdf(content)

    result = PDFExtractor().extract_text(pdf_bytes)

    assert content in result


def test_docx_extractor():
    content = "ZenStore Legal Agreement"

    docx_bytes = create_docx(content)

    result = DocxExtractor().extract_text(docx_bytes)

    assert content in result


def test_docx_extractor_table():
    buffer = BytesIO()

    document = Document()

    table = document.add_table(rows=1, cols=2)

    table.cell(0, 0).text = "Invoice"
    table.cell(0, 1).text = "Amount"

    document.save(buffer)

    result = DocxExtractor().extract_text(buffer.getvalue())

    assert "Invoice" in result
    assert "Amount" in result