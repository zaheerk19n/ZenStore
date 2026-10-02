from app.nlp.keyword_extractor import KeywordExtractor


extractor = KeywordExtractor()


def test_keyword_extraction():
    text = """
    ZenStore is a document management system.
    ZenStore provides secure document management,
    document search, document storage, and document sharing.
    """

    result = extractor.extract(text)

    assert result
    assert len(result) <= 20
    assert all("keyword" in item for item in result)
    assert all("score" in item for item in result)


def test_keywords_are_sorted_by_score():
    text = """
    document document document
    storage storage
    security
    """

    result = extractor.extract(text)

    scores = [item["score"] for item in result]

    assert scores == sorted(scores, reverse=True)


def test_max_20_keywords():
    text = " ".join(
        f"keyword{i}" for i in range(100)
    )

    result = extractor.extract(text, max_keywords=20)

    assert len(result) <= 20


def test_empty_text():
    assert extractor.extract("") == []


def test_whitespace_text():
    assert extractor.extract("   ") == []


def test_custom_keyword_limit():
    text = """
    document storage security authentication
    database api architecture deployment
    """

    result = extractor.extract(text, max_keywords=5)

    assert len(result) <= 5