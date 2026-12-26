# Routeit

Find the best driving route between two places (default: **Kolathur → OMR, Chennai**) with live-traffic duration, alternative routes, and a written + spoken recommendation.

- **backend/** – Python FastAPI service. Calls the Google **Routes API** (traffic-aware, alternatives), classifies traffic, scores routes (time + distance + number of turns) and builds the message/voice text.
- **frontend/** – React (Vite) app. Shows routes on Google Maps, the summary message, and speaks it using the browser's Speech Synthesis.

## Finding your way around the code

The folders already separate the backend, frontend, and their responsibilities:

- **Backend**
  - [`backend/app/main.py`](backend/app/main.py) creates the FastAPI app and registers its routes.
  - [`backend/app/api/routes.py`](backend/app/api/routes.py) handles HTTP requests and calls the services.
  - [`backend/app/schemas.py`](backend/app/schemas.py) defines request, response, and route data.
  - [`backend/app/services/`](backend/app/services/) fetches routes (`routes_client.py` or `demo_client.py`), analyzes them (`analysis.py`), answers questions (`qa.py`), and stores potholes (`potholes.py`). `geo.py` handles map geometry.
  - [`backend/tests/test_routes.py`](backend/tests/test_routes.py) tests the backend behavior.
- **Frontend**
  - [`frontend/src/main.jsx`](frontend/src/main.jsx) sets up the website's page routes; [`frontend/src/App.jsx`](frontend/src/App.jsx) coordinates the route-planning screen.
  - [`frontend/src/components/`](frontend/src/components/) contains the screen's reusable UI; [`frontend/src/hooks/`](frontend/src/hooks/) manages route requests, the assistant, and speech.
  - [`frontend/src/api/routeApi.js`](frontend/src/api/routeApi.js) sends requests to the backend; [`frontend/src/utils/`](frontend/src/utils/) contains helpers such as voice command parsing.
  - [`frontend/src/landing/`](frontend/src/landing/) contains the public website pages and their shared layout.

For example, finding a route starts in the frontend's `useRouteAnalysis` hook,
which calls `routeApi.js`. The backend endpoint in `api/routes.py` fetches
routes through a client, then `services/analysis.py` scores them and builds
the response shown by the frontend.

The `__init__.py` files in `backend/app/`, `api/`, and `services/` identify
Python packages. They can be empty because they do not need startup code;
they now contain short descriptions so their purpose is easier to see. They
are kept for compatibility with package discovery and tooling.

On the selected route, orange marks slow traffic and red marks traffic jams. Blue
shows the route where traffic is normal or unavailable. The map legend shows the
total duration and traffic delay; it does not estimate delay for individual segments.
Demo mode uses sample traffic segments.

## Website

The frontend serves a landing page at `/` and the app at `/app`, with `/privacy`, `/terms` and a 404 page. It has
dark and light themes (system default, with a toggle) that the app screen shares. Copy lives in
`frontend/src/landing/content.js`; replace every `{{placeholder}}` (builder name, testimonials, contact email,
last updated date) with real details before publishing. The hero screenshots are
`frontend/public/routeit-app-dark.png` and `routeit-app-light.png`, and `og-image.png` is the social card (set an
absolute URL for it once the site has a domain).

## Root, the voice assistant

The app is voice first: the orb docked over the map is Root, the assistant, and the main way to use the app.
Typing lives in a collapsed "Type or tap instead" section. Tap the orb once (Chrome or Edge, microphone
allowed); Root then listens continuously and remembers that choice on your next visit. Say "Hey Root" followed
by a command, or the wake word alone and wait for "Yes?" (a greeting is required because "root" sounds like
"route"; "Hey Routeit" still works too). Route commands ("find route from X to Y", "find the route", "show the
fastest route") also work without the wake word; everything else, including questions and short words like
"stop", needs "Hey Root" so ordinary conversation never triggers it. Your words appear live in the captions as
you speak, and everything Root says is captioned too. Commands:

- "find route from Anna Nagar to OMR", "take me to Kolathur" – plan a route
- "swap locations" – reverses From/To and re-plans
- "which route has more traffic?", "which route has fewer potholes?" – questions answered by voice
- "show the fastest route", "show the second route", "show the recommended route" – highlight a route
- "read the summary", "say that again" – replay what was said
- "report a pothole" – reports one at your current location
- "dark mode", "light mode" – switch the theme
- "stop" – stops speaking, "go to sleep" – turns voice off, "help" – lists the commands

Speech recognition runs in the browser, so only the browser's own speech service hears the audio.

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
