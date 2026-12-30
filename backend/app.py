"""FastAPI backend for SMS Shield — SMS Spam Detection using an existing trained ML pipeline."""

from __future__ import annotations

import logging
import os
import warnings
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

import joblib
import sklearn
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

try:
    from dotenv import load_dotenv

    load_dotenv(Path(__file__).resolve().parent / ".env")
except ImportError:
    pass

# ---------------------------------------------------------------------------
# Logging & Configuration
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO"),
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("sms_shield.api")

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_MODEL_PATH = (BASE_DIR.parent / "model" / "spam_model.pkl").resolve()
MAX_MESSAGE_LENGTH = int(os.getenv("MAX_MESSAGE_LENGTH", "10000"))

raw_model_path = os.getenv("MODEL_PATH", "").strip()
if raw_model_path:
    configured = Path(raw_model_path)
    MODEL_PATH = (
        configured.resolve()
        if configured.is_absolute()
        else (BASE_DIR / configured).resolve()
    )
else:
    MODEL_PATH = DEFAULT_MODEL_PATH

DEFAULT_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]
cors_env = os.getenv("CORS_ORIGINS", "").strip()
ALLOWED_ORIGINS = (
    [origin.strip() for origin in cors_env.split(",") if origin.strip()]
    if cors_env
    else DEFAULT_ORIGINS
)


# ---------------------------------------------------------------------------
# Model State (loaded once at startup)
# ---------------------------------------------------------------------------
class ModelState:
    def __init__(self) -> None:
        self.model: Any = None
        self.loaded: bool = False
        self.error: str | None = None
        self.version_warning: str | None = None
        self.has_predict_proba: bool = False
        self.classes: list[str] = []
        self.metadata: dict[str, Any] = {}


def _extract_model_metadata(model: Any) -> dict[str, Any]:
    """Read actual pipeline configuration from the loaded estimator without inventing metrics."""
    info: dict[str, Any] = {
        "pipeline_type": type(model).__name__,
        "algorithm": "Complement Naive Bayes",
        "feature_extraction": "TF-IDF",
        "dataset": "UCI SMS Spam Collection",
        "sklearn_runtime_version": sklearn.__version__,
        "steps": [],
    }

    steps = getattr(model, "named_steps", None)
    if isinstance(steps, dict):
        info["steps"] = [
            {"name": name, "estimator": type(estimator).__name__}
            for name, estimator in steps.items()
        ]
        # Inspect TF-IDF vectorizer if present
        for estimator in steps.values():
            if hasattr(estimator, "vocabulary_") and hasattr(estimator, "ngram_range"):
                info["vectorizer"] = {
                    "type": type(estimator).__name__,
                    "ngram_range": list(estimator.ngram_range),
                    "sublinear_tf": bool(getattr(estimator, "sublinear_tf", False)),
                    "lowercase": bool(getattr(estimator, "lowercase", True)),
                    "vocabulary_size": int(len(estimator.vocabulary_)),
                }
            if hasattr(estimator, "class_count_") and hasattr(estimator, "alpha"):
                class_names = [str(c).lower() for c in getattr(estimator, "classes_", [])]
                counts = {
                    cls: int(cnt)
                    for cls, cnt in zip(class_names, estimator.class_count_.tolist())
                }
                info["classifier"] = {
                    "type": type(estimator).__name__,
                    "alpha": float(estimator.alpha),
                    "fit_prior": bool(getattr(estimator, "fit_prior", True)),
                    "training_sample_counts": counts,
                    "total_training_samples": int(sum(counts.values())),
                }

    return info


def load_model(state: ModelState, model_path: Path) -> None:
    """Load the existing joblib scikit-learn pipeline once into application state."""
    state.model = None
    state.loaded = False
    state.error = None
    state.version_warning = None
    state.has_predict_proba = False
    state.classes = []
    state.metadata = {}

    if not model_path.exists():
        msg = f"Model file not found at '{model_path}'. Please ensure spam_model.pkl is present."
        logger.error(msg)
        state.error = msg
        return

    try:
        with warnings.catch_warnings(record=True) as caught_warnings:
            warnings.simplefilter("always")
            loaded_model = joblib.load(model_path)

        version_msgs: list[str] = []
        for w in caught_warnings:
            if "InconsistentVersionWarning" in w.category.__name__ or "unpickle estimator" in str(w.message):
                version_msgs.append(str(w.message))
            logger.warning("%s: %s", w.category.__name__, w.message)

        if not hasattr(loaded_model, "predict"):
            raise TypeError("Loaded object does not expose a scikit-learn predict() method.")

        state.model = loaded_model
        state.loaded = True
        state.has_predict_proba = callable(getattr(loaded_model, "predict_proba", None))
        state.classes = [str(c).lower() for c in getattr(loaded_model, "classes_", [])]
        if version_msgs:
            # Keep a concise summary for the API response
            state.version_warning = (
                f"Model was serialized with an older scikit-learn version (1.6.1) "
                f"and loaded with {sklearn.__version__}. "
                f"For guaranteed parity, run with Python 3.12 and scikit-learn 1.6.1."
            )
            if "1.6.1" not in version_msgs[0]:
                state.version_warning = version_msgs[0]

        state.metadata = _extract_model_metadata(loaded_model)
        state.metadata["has_predict_proba"] = state.has_predict_proba
        state.metadata["classes"] = state.classes
        state.metadata["model_file"] = model_path.name
        state.metadata["version_warning"] = state.version_warning

        logger.info(
            "Loaded ML model from %s (classes=%s, predict_proba=%s, sklearn=%s)",
            model_path,
            state.classes,
            state.has_predict_proba,
            sklearn.__version__,
        )
    except Exception as exc:
        logger.exception("Failed to load model from %s", model_path)
        state.error = f"Failed to load model: {type(exc).__name__}: {exc}"


# ---------------------------------------------------------------------------
# Application Lifespan & Setup
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    state = ModelState()
    load_model(state, MODEL_PATH)
    app.state.model_state = state
    yield
    logger.info("Shutting down SMS Shield API.")


app = FastAPI(
    title="SMS Shield API",
    description="REST API serving an existing TF-IDF + Complement Naive Bayes spam classification pipeline.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------
class PredictRequest(BaseModel):
    message: str = Field(..., description="The SMS message text to classify.")


class PredictResponse(BaseModel):
    prediction: str = Field(..., description="Predicted label: 'spam' or 'ham'.")
    confidence: float | None = Field(
        default=None,
        description="Model probability for the predicted class from predict_proba(), or null if unavailable.",
    )
    probabilities: dict[str, float] | None = Field(
        default=None,
        description="Per-class probabilities from predict_proba(), or null if unavailable.",
    )
    message: str = Field(..., description="The analyzed SMS message.")


def _get_state(request: Request) -> ModelState:
    return request.app.state.model_state


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@app.get("/", tags=["Status"])
def root(request: Request) -> dict[str, Any]:
    state = _get_state(request)
    return {
        "name": "SMS Shield API",
        "status": "running",
        "version": app.version,
        "model_loaded": state.loaded,
        "docs": "/docs",
    }


@app.get("/health", tags=["Status"])
def health_check(request: Request) -> JSONResponse:
    state = _get_state(request)
    payload = {
        "status": "ok" if state.loaded else "degraded",
        "model_loaded": state.loaded,
        "model_file": MODEL_PATH.name,
        "sklearn_version": sklearn.__version__,
        "has_predict_proba": state.has_predict_proba,
        "classes": state.classes,
        "version_warning": state.version_warning,
        "error": state.error,
    }
    status_code = status.HTTP_200_OK if state.loaded else status.HTTP_503_SERVICE_UNAVAILABLE
    return JSONResponse(status_code=status_code, content=payload)


@app.get("/model-info", tags=["Model"])
def model_info(request: Request) -> dict[str, Any]:
    state = _get_state(request)
    if not state.loaded:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=state.error or "Model is not loaded.",
        )
    return state.metadata


@app.post("/predict", response_model=PredictResponse, tags=["Prediction"])
def predict_sms(payload: PredictRequest, request: Request) -> PredictResponse:
    state = _get_state(request)

    if not state.loaded or state.model is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=state.error or "ML model is not loaded on the server.",
        )

    raw_message = payload.message
    cleaned = raw_message.strip()
    if not cleaned:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message cannot be empty. Please paste an SMS message to analyze.",
        )

    if len(cleaned) > MAX_MESSAGE_LENGTH:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Message exceeds the maximum allowed length of {MAX_MESSAGE_LENGTH:,} characters.",
        )

    try:
        predicted_raw = state.model.predict([cleaned])[0]
        predicted_label = str(predicted_raw).strip().lower()

        confidence: float | None = None
        class_probabilities: dict[str, float] | None = None

        if state.has_predict_proba:
            try:
                proba_row = state.model.predict_proba([cleaned])[0]
                model_classes = [str(c).strip().lower() for c in getattr(state.model, "classes_", [])]
                if model_classes and len(model_classes) == len(proba_row):
                    class_probabilities = {
                        cls: round(float(prob), 4)
                        for cls, prob in zip(model_classes, proba_row)
                    }
                    if predicted_label in model_classes:
                        idx = model_classes.index(predicted_label)
                        confidence = round(float(proba_row[idx]), 4)
            except (AttributeError, NotImplementedError) as proba_exc:
                logger.warning("predict_proba unavailable at runtime: %s", proba_exc)
                confidence = None
                class_probabilities = None

        return PredictResponse(
            prediction=predicted_label,
            confidence=confidence,
            probabilities=class_probabilities,
            message=raw_message,
        )
    except HTTPException:
        raise
    except Exception:
        logger.exception("Error while running spam classification.")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected error occurred while analyzing the message.",
        )


if __name__ == "__main__":
    import uvicorn

    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("app:app", host=host, port=port, reload=True)
