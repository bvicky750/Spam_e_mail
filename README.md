# SMS Shield — SMS Spam Detection Dashboard

A standalone full-stack web application that classifies SMS messages as **SPAM** or **HAM (Legitimate Message)** using your existing trained scikit-learn pipeline (`model/spam_model.pkl`).

> No model is trained, mocked, or replaced. Every prediction and probability score comes directly from `model/spam_model.pkl` via `predict()` and `predict_proba()`.

## Project Structure

```text
nammadhan/
├── backend/
│   ├── app.py              # FastAPI REST API (loads spam_model.pkl once on startup)
│   ├── requirements.txt    # Python dependencies (pinned scikit-learn==1.6.1)
│   └── .env.example        # Backend environment configuration template
├── frontend/
│   ├── public/
│   │   └── shield.svg
│   ├── src/
│   │   ├── components/     # Sidebar, Header, StatsCards, Analyzer, Result, History, About
│   │   ├── hooks/          # useScanHistory (localStorage persistence)
│   │   ├── services/       # api.js REST client
│   │   ├── App.jsx
│   │   ├── config.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example        # Frontend API URL template
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── model/
│   └── spam_model.pkl      # Existing TF-IDF + Complement Naive Bayes pipeline
├── .gitignore
└── README.md
```

## Model Details

- **Algorithm:** Complement Naive Bayes (`ComplementNB`)
- **Feature Extraction:** TF-IDF (`TfidfVectorizer`)
- **Dataset:** UCI SMS Spam Collection
- **Classification:** Binary (`spam` / `ham`)
- **Original training environment:** scikit-learn `1.6.1`

No accuracy/precision/recall/F1 metrics are displayed because evaluation reports are not stored inside `spam_model.pkl`. Live pipeline metadata (vocabulary size, n-gram range, smoothing `alpha`, fitted class counts, runtime `scikit-learn` version) is inspected directly from the loaded estimator via `GET /model-info`.

---

## Setup & Execution

### Recommended Runtime (Exact Model Parity)

Use **Python 3.12** with `scikit-learn==1.6.1` to match the version used to serialize `spam_model.pkl`.

> **Compatibility note:** If your machine runs a newer Python version (such as Python 3.15 with `scikit-learn 1.10.0`), scikit-learn will emit an `InconsistentVersionWarning` when unpickling. The API logs that warning and surfaces it on `/health` and `/model-info` rather than hiding it.

### 1. Start the Backend (FastAPI)

```powershell
cd backend

# Option A: Recommended Python 3.12 virtual environment
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Option B: Reuse the pre-configured backend/.venv if already created in this workspace
# .\.venv\Scripts\Activate.ps1

# Optional: copy env template to customize MODEL_PATH or CORS_ORIGINS
Copy-Item .env.example .env

# Run the API server
uvicorn app:app --host 127.0.0.1 --port 8000 --reload
```

Verify the API is running:
- Status: http://127.0.0.1:8000/
- Health check: http://127.0.0.1:8000/health
- Interactive Swagger docs: http://127.0.0.1:8000/docs

### 2. Start the Frontend (React + Vite)

In a second terminal:

```powershell
cd frontend
npm install

# Optional: copy env template to point at a different backend URL
Copy-Item .env.example .env

npm run dev
```

Open the URL printed by Vite (default: http://localhost:5173).

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `MODEL_PATH` | `../model/spam_model.pkl` | Path to the trained joblib `.pkl` pipeline (relative paths resolve from `backend/`). |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173` | Comma-separated origins allowed by CORS. |
| `MAX_MESSAGE_LENGTH` | `10000` | Maximum allowed message length in characters. |
| `HOST` | `127.0.0.1` | Host used when running `python app.py`. |
| `PORT` | `8000` | Port used when running `python app.py`. |
| `LOG_LEVEL` | `INFO` | Python logging level. |

### Frontend (`frontend/.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://127.0.0.1:8000` | Base URL of the FastAPI backend (no trailing slash). |

---

## API Documentation

### `GET /`

Returns basic API status.

```json
{
  "name": "SMS Shield API",
  "status": "running",
  "version": "1.0.0",
  "model_loaded": true,
  "docs": "/docs"
}
```

### `GET /health`

Reports whether `spam_model.pkl` loaded successfully on startup. Returns HTTP `200` when ready or HTTP `503` when the model failed to load.

```json
{
  "status": "ok",
  "model_loaded": true,
  "model_file": "spam_model.pkl",
  "sklearn_version": "1.6.1",
  "has_predict_proba": true,
  "classes": ["ham", "spam"],
  "version_warning": null,
  "error": null
}
```

### `GET /model-info`

Returns inspected metadata from the loaded scikit-learn pipeline (no fabricated metrics). Returns HTTP `503` if the model is not loaded.

### `POST /predict`

Classifies an SMS message using the loaded ML pipeline.

**Request Body:**

```json
{
  "message": "Congratulations! You won a prize. Claim now!"
}
```

**Success Response (`200 OK`):**

```json
{
  "prediction": "spam",
  "confidence": 0.9995,
  "probabilities": {
    "ham": 0.0005,
    "spam": 0.9995
  },
  "message": "Congratulations! You won a prize. Claim now!"
}
```

- `confidence` is the actual `predict_proba()` score for the predicted class, or `null` if unavailable.
- `probabilities` contains per-class scores from `predict_proba()`, or `null` if unavailable.

**Error Responses:**
- `400 Bad Request` — Empty/whitespace-only message or message exceeds `MAX_MESSAGE_LENGTH`.
- `422 Unprocessable Entity` — Missing or non-string `message` field.
- `503 Service Unavailable` — Model failed to load on startup.
- `500 Internal Server Error` — Unexpected inference error.

---

## Privacy

Scan history and statistics are stored exclusively in your browser's `localStorage` under the key `sms_shield_scan_history_v1`. Messages are sent only to your configured FastAPI backend and are never transmitted to third-party services.
hiii