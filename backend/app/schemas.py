from enum import Enum

from pydantic import BaseModel, Field


class RouteRequest(BaseModel):
    origin: str = Field(default="Kolathur, Chennai", min_length=2, max_length=200)
    destination: str = Field(default="OMR, Chennai", min_length=2, max_length=200)


class TrafficLevel(str, Enum):
    LIGHT = "light"
    MODERATE = "moderate"
    HEAVY = "heavy"


class TrafficInterval(BaseModel):
    start_index: int = Field(ge=0)
    end_index: int = Field(ge=0)
    speed: str


class RawRoute(BaseModel):
    """Provider-agnostic route as returned by a routes client."""

    description: str = ""
    duration_seconds: int
    static_duration_seconds: int
    distance_meters: int
    step_count: int
    encoded_polyline: str
    slow_fraction: float = 0.0
    jam_fraction: float = 0.0
    traffic_intervals: list[TrafficInterval] = Field(default_factory=list)


class RouteOption(BaseModel):
    id: int
    name: str
    duration_minutes: int
    typical_duration_minutes: int
    traffic_delay_minutes: int
    distance_km: float
    turns: int
    potholes: int = 0
    detour_km: float = 0.0
    traffic: TrafficLevel
    tags: list[str]
    encoded_polyline: str
    traffic_intervals: list[TrafficInterval] = Field(default_factory=list)


class RouteAnalysis(BaseModel):
    origin: str
    destination: str
    routes: list[RouteOption]
    recommended_id: int
    message: str
    voice: str


class AskRequest(RouteRequest):
    question: str = Field(min_length=2, max_length=300)


class AskResponse(BaseModel):
    answer: str
    analysis: RouteAnalysis


class PotholeReport(BaseModel):
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)


class PotholeReportResult(BaseModel):
    created: bool
    total: int
