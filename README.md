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

`POST /api/routes/analyze` with `{ "origin": "Kolathur, Chennai", "destination": "OMR, Chennai" }` returns routes (duration, typical duration, traffic delay, distance, turns, traffic level, reported potholes, detour km, tags `fastest`/`shortest`/`easiest`), `recommended_id`, `message` and `voice`.

`POST /api/routes/ask` takes the same body plus `question` (e.g. "which route has more traffic?"). It re-fetches live data and returns a short `answer` plus the fresh analysis. The UI lets you type or speak (mic, Chrome/Edge) the question; the answer is spoken back.

`POST /api/potholes` with `{ "lat": 13.05, "lng": 80.21 }` records a crowd-sourced pothole (stored in SQLite, `POTHOLES_DB_PATH`, default `potholes.db`; reports within ~15 m are merged). A route counts potholes within 25 m of its path.

Diversions are reported as `detour_km` (extra distance vs the shortest route). Live road closures aren't included because Google's Routes API doesn't expose them.

The recommended route minimises `duration + 0.25 × turns + 0.25 × km + 0.5 × potholes`.

## Tests

```powershell
cd backend; .\.venv\Scripts\python -m pytest
cd frontend; npm test; npm run lint; npm run build
```
