from pydantic import BaseModel, Field, field_validator
from typing import Optional
from enum import Enum


class TeachingStyle(str, Enum):
    interactive = "Interactive"
    lecture = "Lecture"
    story_based = "Story-Based"
    inquiry = "Inquiry-Based"
    flipped = "Flipped Classroom"


class LLMProvider(str, Enum):
    gemini = "gemini"
    groq = "groq"
    auto = "auto"


class LessonRequest(BaseModel):
    subject: str = Field(..., min_length=2, max_length=100)
    topic: str = Field(..., min_length=2, max_length=200)
    grade: int = Field(..., ge=1, le=12)
    duration: int = Field(..., ge=10, le=180)
    style: TeachingStyle = TeachingStyle.interactive
    additional_notes: Optional[str] = Field(default=None, max_length=500)
    preferred_llm: LLMProvider = LLMProvider.auto
    regenerate_instruction: Optional[str] = Field(default=None, max_length=300)

    @field_validator("subject", "topic")
    @classmethod
    def strip_whitespace(cls, v: str) -> str:
        return v.strip()


class LLMResult(BaseModel):
    provider: str
    model: str
    content: str
    tokens_used: Optional[int] = None
    latency_ms: Optional[float] = None
    quality_score: Optional[float] = None


class LessonResponse(BaseModel):
    lesson_plan: str
    provider_used: str
    model_used: str
    all_results: Optional[list[LLMResult]] = None
    tokens_used: Optional[int] = None
    latency_ms: Optional[float] = None


class ErrorResponse(BaseModel):
    detail: str
    providers_tried: Optional[list[str]] = None
