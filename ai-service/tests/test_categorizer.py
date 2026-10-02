from app.nlp.categorizer import DocumentCategorizer


categorizer = DocumentCategorizer()


def test_financial_statement():
    text = """
    Financial Statement
    Balance Sheet
    Assets
    Liabilities
    Revenue
    Expenses
    """

    assert categorizer.categorize(text) == "Financial Statement"


def test_legal_agreement():
    text = """
    This Agreement is entered into between the parties.
    The contract contains confidentiality and termination clauses.
    """

    assert categorizer.categorize(text) == "Legal Agreement"


def test_resume():
    text = """
    Resume
    Professional Summary
    Work Experience
    Education
    Skills
    Projects
    Certifications
    """

    assert categorizer.categorize(text) == "Resume"


def test_invoice():
    text = """
    Invoice
    Invoice Number: INV-1001
    Bill To: Customer
    Quantity
    Subtotal
    Tax
    Total Amount
    Due Date
    """

    assert categorizer.categorize(text) == "Invoice"


def test_technical_documentation():
    text = """
    Technical Documentation
    API endpoint configuration
    Database architecture
    Authentication
    Deployment
    Installation
    """

    assert categorizer.categorize(text) == "Technical Documentation"


def test_academic_paper():
    text = """
    Abstract
    Introduction
    Literature Review
    Methodology
    Research
    Results
    Discussion
    Conclusion
    References
    """

    assert categorizer.categorize(text) == "Academic Paper"


def test_general_document():
    text = """
    This is a simple personal note about today's activities.
    """

    assert categorizer.categorize(text) == "General Document"


def test_empty_document():
    assert categorizer.categorize("") == "General Document"

def test_categorization_with_confidence():
    text = """
    Invoice
    Invoice Number: INV-1001
    Bill To: Customer
    Subtotal
    Tax
    Total Amount
    """

    result = categorizer.categorize_with_confidence(text)

    assert result.category == "Invoice"
    assert 0 < result.confidence <= 1