# Routeit

Find the best driving route between two places (default: **Kolathur → OMR, Chennai**) with live-traffic duration, alternative routes, and a written + spoken recommendation.

- **backend/** – Python FastAPI service. Calls the Google **Routes API** (traffic-aware, alternatives), classifies traffic, scores routes (time + distance + number of turns) and builds the message/voice text.
- **frontend/** – React (Vite) app. Shows routes on Google Maps, the summary message, and speaks it using the browser's Speech Synthesis.

## Setup

Enable **Routes API** (backend key) and **Maps JavaScript API** (frontend key) in Google Cloud.

```powershell
# Backend
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
copy .env.example .env      # set GOOGLE_MAPS_API_KEY (or DEMO_MODE=true for sample data)
.\.venv\Scripts\uvicorn app.main:app --reload --port 8000

# Frontend (new terminal)
cd frontend
npm install
copy .env.example .env      # set VITE_GOOGLE_MAPS_API_KEY
npm run dev                 # http://localhost:5173 (proxies /api to :8000)
```

## API

`POST /api/routes/analyze` with `{ "origin": "Kolathur, Chennai", "destination": "OMR, Chennai" }` returns routes (duration, typical duration, traffic delay, distance, turns, traffic level, tags `fastest`/`shortest`/`easiest`), `recommended_id`, `message` and `voice`.

The recommended route minimises `duration + 0.25 × turns + 0.25 × km`.

## Tests

```powershell
cd backend; .\.venv\Scripts\python -m pytest
cd frontend; npm test; npm run lint; npm run build
```
