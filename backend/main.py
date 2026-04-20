"""
FastAPI backend for AI Lesson Plan Generator.
Endpoints:
  GET  /api/providers         → list configured LLM providers
  POST /api/generate          → generate a lesson plan
  POST /api/regenerate        → regenerate with a variation instruction
"""

import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import LessonRequest, LessonResponse, LLMProvider
from prompt_builder import build_prompt
from llm_service import generate_lesson_plan, get_available_providers


@asynccontextmanager
async def lifespan(app: FastAPI):
    providers = get_available_providers()
    available = [p["label"] for p in providers if p["available"]]
    print(f"✅ AI Lesson Plan Generator started")
    print(f"   Configured LLM providers: {', '.join(available) if available else 'NONE — add keys to .env'}")
    yield


app = FastAPI(
    title="AI Lesson Plan Generator",
    description="Generate pedagogy-aware, classroom-ready lesson plans using multiple LLMs.",
    version="1.0.0",
    lifespan=lifespan,
)

import os as _os
_ORIGINS = _os.getenv("ALLOWED_ORIGINS", "*")
_origin_list = [o.strip() for o in _ORIGINS.split(",")] if _ORIGINS != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origin_list,
    allow_credentials=_ORIGINS != "*",
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/providers")
async def list_providers():
    """Return all LLM providers and which ones are configured."""
    return {"providers": get_available_providers()}


@app.get("/api/health")
async def health():
    return {"status": "ok"}


@app.post("/api/generate", response_model=LessonResponse)
async def generate(req: LessonRequest):
    """Generate a full lesson plan from teacher inputs."""
    start = time.monotonic()
    prompt = build_prompt(req)

    try:
        best, all_results = await generate_lesson_plan(prompt, req.preferred_llm)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    total_latency = round((time.monotonic() - start) * 1000, 1)

    return LessonResponse(
        lesson_plan=best.content,
        provider_used=best.provider,
        model_used=best.model,
        all_results=all_results,
        tokens_used=best.tokens_used,
        latency_ms=total_latency,
    )


@app.post("/api/regenerate", response_model=LessonResponse)
async def regenerate(req: LessonRequest):
    """
    Regenerate with a variation instruction (e.g. 'Make it more interactive',
    'Simplify language for struggling students').
    """
    if not req.regenerate_instruction:
        raise HTTPException(
            status_code=400,
            detail="regenerate_instruction is required for regeneration.",
        )
    return await generate(req)
