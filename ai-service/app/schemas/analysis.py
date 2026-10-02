from pydantic import BaseModel, Field


class KeywordResult(BaseModel):
    keyword: str
    score: float = Field(ge=0)


class AnalysisResponse(BaseModel):
    category: str
    keywords: list[KeywordResult]