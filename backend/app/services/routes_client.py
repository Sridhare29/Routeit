from typing import Protocol

import httpx

from app.config import Settings
from app.schemas import RawRoute, TrafficInterval

FIELD_MASK = ",".join(
    [
        "routes.description",
        "routes.duration",
        "routes.staticDuration",
        "routes.distanceMeters",
        "routes.polyline.encodedPolyline",
        "routes.legs.steps.navigationInstruction",
        "routes.travelAdvisory.speedReadingIntervals",
    ]
)


class RoutesClientError(Exception):
    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.status_code = status_code


class RoutesClient(Protocol):
    async def compute_routes(self, origin: str, destination: str) -> list[RawRoute]: ...


def _seconds(value: str | None) -> int:
    return int(float((value or "0s").rstrip("s")))


def _traffic_fractions(intervals: list[dict]) -> tuple[float, float]:
    if not intervals:
        return 0.0, 0.0
    total = max(i.get("endPolylinePointIndex", 0) for i in intervals) or 1
    slow = jam = 0
    for i in intervals:
        length = i.get("endPolylinePointIndex", 0) - i.get("startPolylinePointIndex", 0)
        if i.get("speed") == "SLOW":
            slow += length
        elif i.get("speed") == "TRAFFIC_JAM":
            jam += length
    return slow / total, jam / total


def parse_route(payload: dict) -> RawRoute:
    steps = [s for leg in payload.get("legs", []) for s in leg.get("steps", [])]
    intervals = payload.get("travelAdvisory", {}).get("speedReadingIntervals", [])
    slow, jam = _traffic_fractions(intervals)
    duration = _seconds(payload.get("duration"))
    return RawRoute(
        description=payload.get("description", ""),
        duration_seconds=duration,
        static_duration_seconds=_seconds(payload.get("staticDuration")) or duration,
        distance_meters=payload.get("distanceMeters", 0),
        step_count=sum(1 for s in steps if s.get("navigationInstruction")) or len(steps),
        encoded_polyline=payload.get("polyline", {}).get("encodedPolyline", ""),
        slow_fraction=slow,
        jam_fraction=jam,
        traffic_intervals=[
            TrafficInterval(
                start_index=interval.get("startPolylinePointIndex", 0),
                end_index=interval["endPolylinePointIndex"],
                speed=interval.get("speed", "SPEED_UNSPECIFIED"),
            )
            for interval in intervals
        ],
    )


class GoogleRoutesClient:
    """Calls the Google Routes API (live-traffic aware, with alternatives)."""

    def __init__(self, settings: Settings):
        self._settings = settings

    async def compute_routes(self, origin: str, destination: str) -> list[RawRoute]:
        if not self._settings.google_maps_api_key:
            raise RoutesClientError("GOOGLE_MAPS_API_KEY is not configured", 500)

        body = {
            "origin": {"address": origin},
            "destination": {"address": destination},
            "travelMode": "DRIVE",
            "routingPreference": "TRAFFIC_AWARE_OPTIMAL",
            "computeAlternativeRoutes": True,
            "extraComputations": ["TRAFFIC_ON_POLYLINE"],
            "languageCode": "en-IN",
            "regionCode": "IN",
            "units": "METRIC",
        }
        headers = {
            "X-Goog-Api-Key": self._settings.google_maps_api_key,
            "X-Goog-FieldMask": FIELD_MASK,
        }
        try:
            async with httpx.AsyncClient(timeout=self._settings.request_timeout_seconds) as client:
                response = await client.post(self._settings.routes_api_url, json=body, headers=headers)
        except httpx.HTTPError as exc:
            raise RoutesClientError(f"Could not reach Google Routes API: {exc}") from exc

        if response.status_code != 200:
            detail = response.json().get("error", {}).get("message", response.text)
            raise RoutesClientError(f"Google Routes API error: {detail}")

        routes = response.json().get("routes", [])
        if not routes:
            raise RoutesClientError("No route found between these places", 404)
        return [parse_route(r) for r in routes]
