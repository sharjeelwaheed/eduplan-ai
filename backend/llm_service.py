"""
Multi-LLM service — free providers only.

Supported:
  - Google Gemini Flash  (free via AI Studio, 15 RPM)
  - Groq / Llama 3.3 70B (free tier, very fast)

Strategy "auto": runs all available providers concurrently, returns the
richest/longest response (quality heuristic).
"""

import asyncio
import os
import time

from dotenv import load_dotenv
from models import LLMProvider, LLMResult

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GROQ_API_KEY   = os.getenv("GROQ_API_KEY", "")

GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
GROQ_MODEL   = os.getenv("GROQ_MODEL",   "llama-3.3-70b-versatile")

SYSTEM_PROMPT = (
    "You are an expert school teacher and curriculum designer with 20+ years of experience. "
    "You create detailed, classroom-ready lesson plans that are pedagogically sound, "
    "engaging, and immediately actionable by any teacher."
)


def _quality_score(text: str) -> float:
    score  = len(text) / 100.0
    score += text.count("##") * 5
    score += text.count("###") * 3
    score += text.count("- ") * 0.5
    score += text.count("**") * 0.3
    return score


# ── Gemini ────────────────────────────────────────────────────────────────────
async def _call_gemini(prompt: str) -> LLMResult:
    import google.generativeai as genai  # type: ignore

    # Try models in order until one works (free-tier availability varies by project)
    models_to_try = [GEMINI_MODEL, "gemini-1.5-flash", "gemini-1.5-flash-8b", "gemini-pro"]
    # Deduplicate while preserving order
    seen = set()
    models_to_try = [m for m in models_to_try if not (m in seen or seen.add(m))]

    last_exc = None
    for model_name in models_to_try:
        try:
            genai.configure(api_key=GEMINI_API_KEY)
            model = genai.GenerativeModel(
                model_name=model_name,
                system_instruction=SYSTEM_PROMPT,
            )
            start = time.monotonic()
            loop  = asyncio.get_event_loop()
            resp  = await loop.run_in_executor(
                None,
                lambda: model.generate_content(
                    prompt,
                    generation_config=genai.types.GenerationConfig(
                        temperature=0.7,
                        max_output_tokens=2048,
                    ),
                ),
            )
            latency = (time.monotonic() - start) * 1000
            content = resp.text or ""
            return LLMResult(
                provider="gemini",
                model=model_name,
                content=content,
                latency_ms=round(latency, 1),
                quality_score=_quality_score(content),
            )
        except Exception as exc:
            last_exc = exc
            # Only retry next model on quota/rate errors
            if "429" in str(exc) or "quota" in str(exc).lower() or "rate" in str(exc).lower():
                continue
            raise RuntimeError(f"Gemini error: {exc}") from exc

    raise RuntimeError(f"Gemini error (all models exhausted): {last_exc}") from last_exc


# ── Groq ──────────────────────────────────────────────────────────────────────
async def _call_groq(prompt: str) -> LLMResult:
    try:
        from groq import AsyncGroq  # type: ignore

        client = AsyncGroq(api_key=GROQ_API_KEY)
        start  = time.monotonic()
        resp   = await client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user",   "content": prompt},
            ],
            temperature=0.7,
            max_tokens=4096,
        )
        latency = (time.monotonic() - start) * 1000
        content = resp.choices[0].message.content or ""
        return LLMResult(
            provider="groq",
            model=GROQ_MODEL,
            content=content,
            tokens_used=resp.usage.total_tokens if resp.usage else None,
            latency_ms=round(latency, 1),
            quality_score=_quality_score(content),
        )
    except Exception as exc:
        raise RuntimeError(f"Groq error: {exc}") from exc


# ── Provider registry ─────────────────────────────────────────────────────────
_PROVIDERS = {
    LLMProvider.gemini: (_call_gemini, lambda: bool(GEMINI_API_KEY)),
    LLMProvider.groq:   (_call_groq,   lambda: bool(GROQ_API_KEY)),
}


def _available() -> list[LLMProvider]:
    return [p for p, (_, check) in _PROVIDERS.items() if check()]


# ── Public API ────────────────────────────────────────────────────────────────
async def generate_lesson_plan(
    prompt: str,
    preferred_llm: LLMProvider = LLMProvider.auto,
) -> tuple[LLMResult, list[LLMResult]]:
    """
    Returns (best_result, all_results).
    auto  → run all available concurrently, pick highest quality_score.
    <x>   → call that provider, fall back to others on failure.
    """
    available = _available()
    if not available:
        raise RuntimeError(
            "No free LLM API keys configured.\n"
            "Add GEMINI_API_KEY (aistudio.google.com) or "
            "GROQ_API_KEY (console.groq.com) to backend/.env"
        )

    if preferred_llm != LLMProvider.auto:
        ordered = [preferred_llm] + [p for p in available if p != preferred_llm]
    else:
        ordered = available

    fns = [_PROVIDERS[p][0] for p in ordered if p in _PROVIDERS]

    results: list[LLMResult] = []
    errors:  list[str]       = []

    if preferred_llm == LLMProvider.auto:
        raw = await asyncio.gather(*[fn(prompt) for fn in fns], return_exceptions=True)
        for item in raw:
            if isinstance(item, Exception):
                errors.append(str(item))
            else:
                results.append(item)
    else:
        for fn in fns:
            try:
                results.append(await fn(prompt))
                break
            except Exception as exc:
                errors.append(str(exc))

    if not results:
        raise RuntimeError(f"All providers failed. Errors: {'; '.join(errors)}")

    best = max(results, key=lambda r: r.quality_score or 0)
    return best, results


def get_available_providers() -> list[dict]:
    info = [
        ("gemini", GEMINI_API_KEY, GEMINI_MODEL, "Google Gemini",  "Free · AI Studio"),
        ("groq",   GROQ_API_KEY,   GROQ_MODEL,   "Groq / Llama 3", "Free · console.groq.com"),
    ]
    return [
        {"id": id_, "label": label, "model": model, "note": note, "available": bool(key)}
        for id_, key, model, label, note in info
    ]
