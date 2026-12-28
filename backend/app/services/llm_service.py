import logging
from google import genai

from app.core.config import GEMINI_API_KEY, GEMINI_MODEL

logger = logging.getLogger("gradfund.llm")

_client: genai.Client | None = None


def _get_client() -> genai.Client:
    global _client
    if _client is None:
        if not GEMINI_API_KEY:
            raise RuntimeError("GEMINI_API_KEY is not configured")
        _client = genai.Client(api_key=GEMINI_API_KEY)
    return _client


def generate_ai_response(
    prompt: str,
) -> str:
    if not prompt.strip():
        return "No prompt was provided."

    try:
        client = _get_client()
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
        )

        return response.text or "I could not generate a response right now. Please try again."

    except Exception:
        logger.exception("Failed to generate AI response from Gemini")
        return (
            "GradFund AI is temporarily unavailable. "
            "Please verify the AI configuration or try again in a moment."
        )
