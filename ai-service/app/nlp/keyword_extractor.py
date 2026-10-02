import re

from sklearn.feature_extraction.text import TfidfVectorizer


class KeywordExtractor:
    MAX_KEYWORDS = 20

    STOP_WORDS = "english"

    def extract(self, text: str, max_keywords: int = MAX_KEYWORDS) -> list[dict]:
        if not text or not text.strip():
            return []

        max_keywords = min(max_keywords, self.MAX_KEYWORDS)

        cleaned_text = self._clean_text(text)

        if not cleaned_text:
            return []

        vectorizer = TfidfVectorizer(
            stop_words=self.STOP_WORDS,
            ngram_range=(1, 1),
            max_features=100,
            token_pattern=r"(?u)\b[a-zA-Z][a-zA-Z0-9_-]+\b",
        )

        try:
            matrix = vectorizer.fit_transform([cleaned_text])
        except ValueError:
            return []

        terms = vectorizer.get_feature_names_out()
        scores = matrix.toarray()[0]

        keywords = [
            {
                "keyword": term,
                "score": round(float(score), 4),
            }
            for term, score in zip(terms, scores)
            if score > 0
        ]

        keywords.sort(
            key=lambda item: item["score"],
            reverse=True,
        )

        return keywords[:max_keywords]

    @staticmethod
    def _clean_text(text: str) -> str:
        text = text.lower()
        text = re.sub(r"\s+", " ", text)
        text = re.sub(r"[^a-z0-9_\-\s]", " ", text)
        return text.strip()