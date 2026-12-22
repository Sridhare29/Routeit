from fastapi import APIRouter, Depends, HTTPException

from app.config import Settings, get_settings
from app.schemas import (
    AskRequest,
    AskResponse,
    PotholeReport,
    PotholeReportResult,
    RouteAnalysis,
    RouteRequest,
)
from app.services.analysis import analyze_routes
from app.services.demo_client import DemoRoutesClient
from app.services.potholes import PotholeStore, get_pothole_store
from app.services.qa import answer_question
from app.services.routes_client import GoogleRoutesClient, RoutesClient, RoutesClientError

router = APIRouter(prefix="/api", tags=["routes"])


def get_routes_client(settings: Settings = Depends(get_settings)) -> RoutesClient:
    return DemoRoutesClient() if settings.demo_mode else GoogleRoutesClient(settings)


async def _analyze(
    origin: str, destination: str, client: RoutesClient, store: PotholeStore
) -> RouteAnalysis:
    try:
        raw_routes = await client.compute_routes(origin, destination)
    except RoutesClientError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
    return analyze_routes(origin, destination, raw_routes, store.all())


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/routes/analyze", response_model=RouteAnalysis)
async def analyze(
    request: RouteRequest,
    client: RoutesClient = Depends(get_routes_client),
    store: PotholeStore = Depends(get_pothole_store),
) -> RouteAnalysis:
    return await _analyze(request.origin, request.destination, client, store)


@router.post("/routes/ask", response_model=AskResponse)
async def ask(
    request: AskRequest,
    client: RoutesClient = Depends(get_routes_client),
    store: PotholeStore = Depends(get_pothole_store),
) -> AskResponse:
    """Re-fetches live data, then answers a spoken/typed question about the routes."""
    analysis = await _analyze(request.origin, request.destination, client, store)
    return AskResponse(answer=answer_question(request.question, analysis), analysis=analysis)


@router.post("/potholes", response_model=PotholeReportResult, status_code=201)
def report_pothole(
    report: PotholeReport, store: PotholeStore = Depends(get_pothole_store)
) -> PotholeReportResult:
    created = store.add(report.lat, report.lng)
    return PotholeReportResult(created=created, total=len(store.all()))
