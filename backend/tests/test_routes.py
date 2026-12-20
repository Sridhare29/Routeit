import pytest
from fastapi.testclient import TestClient

from app.api.routes import get_routes_client
from app.main import app
from app.schemas import RawRoute, TrafficLevel
from app.services.analysis import analyze_routes, classify_traffic
from app.services.demo_client import DemoRoutesClient
from app.services.routes_client import RoutesClientError, parse_route


def raw(duration=1800, static=1800, meters=10000, steps=10, slow=0.0, jam=0.0, name="via X"):
    return RawRoute(
        description=name,
        duration_seconds=duration,
        static_duration_seconds=static,
        distance_meters=meters,
        step_count=steps,
        encoded_polyline="abc",
        slow_fraction=slow,
        jam_fraction=jam,
    )


def test_classify_traffic_levels():
    assert classify_traffic(raw()) == TrafficLevel.LIGHT
    assert classify_traffic(raw(duration=2100)) == TrafficLevel.MODERATE
    assert classify_traffic(raw(duration=2500)) == TrafficLevel.HEAVY
    assert classify_traffic(raw(jam=0.3)) == TrafficLevel.HEAVY


def test_analysis_tags_and_recommendation():
    routes = [
        raw(duration=2400, static=1800, meters=12000, steps=20, name="via Jam Rd"),
        raw(duration=2100, static=1900, meters=15000, steps=8, name="via Easy Rd"),
        raw(duration=2000, static=1900, meters=9000, steps=30, name="via Short Rd"),
    ]
    result = analyze_routes("A", "B", routes)
    by_name = {r.name: r for r in result.routes}
    assert "fastest" in by_name["via Short Rd"].tags
    assert "shortest" in by_name["via Short Rd"].tags
    assert "easiest" in by_name["via Easy Rd"].tags
    # Easy Rd is 1 min slower than Short Rd but has far fewer turns, so it scores best.
    assert result.routes[result.recommended_id].name == "via Easy Rd"
    assert "Alternatives" in result.message
    assert "via Easy Rd" in result.voice


def test_analysis_requires_routes():
    with pytest.raises(ValueError):
        analyze_routes("A", "B", [])


def test_parse_route_google_payload():
    route = parse_route(
        {
            "description": "via OMR",
            "duration": "2700s",
            "staticDuration": "2000s",
            "distanceMeters": 20000,
            "polyline": {"encodedPolyline": "xyz"},
            "legs": [{"steps": [{"navigationInstruction": {"maneuver": "TURN_LEFT"}}, {"navigationInstruction": {"maneuver": "STRAIGHT"}}, {}]}],
            "travelAdvisory": {
                "speedReadingIntervals": [
                    {"endPolylinePointIndex": 50, "speed": "NORMAL"},
                    {"startPolylinePointIndex": 50, "endPolylinePointIndex": 75, "speed": "SLOW"},
                    {"startPolylinePointIndex": 75, "endPolylinePointIndex": 100, "speed": "TRAFFIC_JAM"},
                ]
            },
        }
    )
    assert route.duration_seconds == 2700
    assert route.static_duration_seconds == 2000
    assert route.step_count == 2
    assert route.slow_fraction == 0.25 and route.jam_fraction == 0.25


@pytest.fixture
def client():
    app.dependency_overrides[get_routes_client] = lambda: DemoRoutesClient()
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_analyze_endpoint(client):
    response = client.post("/api/routes/analyze", json={})
    assert response.status_code == 200
    body = response.json()
    assert body["origin"] == "Kolathur, Chennai"
    assert len(body["routes"]) == 3
    assert body["message"] and body["voice"]


def test_analyze_endpoint_maps_client_errors():
    class Failing:
        async def compute_routes(self, origin, destination):
            raise RoutesClientError("boom", 404)

    app.dependency_overrides[get_routes_client] = lambda: Failing()
    try:
        response = TestClient(app).post("/api/routes/analyze", json={})
    finally:
        app.dependency_overrides.clear()
    assert response.status_code == 404
    assert response.json()["detail"] == "boom"
