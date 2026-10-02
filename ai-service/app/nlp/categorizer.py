import re
from dataclasses import dataclass


@dataclass(frozen=True)
class CategorizationResult:
    category: str
    confidence: float


class DocumentCategorizer:
    CATEGORIES = (
        "Financial Statement",
        "Legal Agreement",
        "Resume",
        "Invoice",
        "Technical Documentation",
        "Academic Paper",
        "General Document",
    )

    KEYWORDS = {
        "Financial Statement": {
            "financial statement": 5,
            "balance sheet": 5,
            "income statement": 5,
            "cash flow statement": 5,
            "profit and loss": 5,
            "profit & loss": 5,
            "assets": 2,
            "liabilities": 2,
            "equity": 2,
            "revenue": 2,
            "expenses": 2,
        },
        "Legal Agreement": {
            "agreement": 4,
            "contract": 4,
            "terms and conditions": 4,
            "clause": 3,
            "party": 2,
            "parties": 2,
            "whereas": 3,
            "hereby": 3,
            "confidentiality": 3,
            "termination": 3,
            "indemnity": 3,
        },
        "Resume": {
            "resume": 6,
            "curriculum vitae": 6,
            "professional summary": 4,
            "work experience": 4,
            "education": 3,
            "skills": 3,
            "projects": 3,
            "certifications": 3,
            "experience": 2,
        },
        "Invoice": {
            "invoice": 6,
            "invoice number": 5,
            "bill to": 4,
            "billing address": 4,
            "amount due": 4,
            "subtotal": 3,
            "tax": 2,
            "total amount": 3,
            "due date": 3,
            "quantity": 2,
        },
        "Technical Documentation": {
            "technical documentation": 6,
            "api": 3,
            "endpoint": 3,
            "installation": 3,
            "configuration": 3,
            "deployment": 3,
            "database": 2,
            "authentication": 2,
            "software": 2,
            "architecture": 3,
            "implementation": 2,
        },
        "Academic Paper": {
            "abstract": 4,
            "introduction": 3,
            "methodology": 4,
            "literature review": 5,
            "research": 3,
            "hypothesis": 4,
            "results": 3,
            "discussion": 3,
            "conclusion": 3,
            "references": 2,
        },
    }

    def categorize(self, text: str) -> str:
        return self.categorize_with_confidence(text).category

    def categorize_with_confidence(self, text: str) -> CategorizationResult:
        if not text or not text.strip():
            return CategorizationResult(
                category="General Document",
                confidence=0.0,
            )

        normalized_text = self._normalize(text)

        scores = {
            category: self._calculate_score(normalized_text, keywords)
            for category, keywords in self.KEYWORDS.items()
        }

        best_category = max(scores, key=scores.get)
        best_score = scores[best_category]

        if best_score == 0:
            return CategorizationResult(
                category="General Document",
                confidence=0.0,
            )

        max_possible_score = sum(self.KEYWORDS[best_category].values())
        confidence = min(best_score / max_possible_score, 1.0)

        return CategorizationResult(
            category=best_category,
            confidence=round(confidence, 4),
        )

    @staticmethod
    def _normalize(text: str) -> str:
        text = text.lower()
        text = re.sub(r"\s+", " ", text)
        return text.strip()

    @staticmethod
    def _calculate_score(text: str, keywords: dict[str, int]) -> int:
        return sum(
            weight
            for keyword, weight in keywords.items()
            if keyword in text
        )