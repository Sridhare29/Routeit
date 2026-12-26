import pytest
from fastapi.testclient import TestClient

from app.api.routes import get_routes_client
from app.main import app
from app.schemas import RawRoute, TrafficLevel
from app.services.analysis import analyze_routes, classify_traffic
from app.services.demo_client import DemoRoutesClient, encode_polyline
from app.services.geo import count_points_near_path, decode_polyline
from app.services.potholes import PotholeStore, get_pothole_store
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
    result = analyze_routes("A", "B", [route]).model_dump()
    assert result["routes"][0]["traffic_intervals"] == [
        {"start_index": 0, "end_index": 50, "speed": "NORMAL"},
        {"start_index": 50, "end_index": 75, "speed": "SLOW"},
        {"start_index": 75, "end_index": 100, "speed": "TRAFFIC_JAM"},
    ]


@pytest.fixture
def client(tmp_path):
    store = PotholeStore(str(tmp_path / "potholes.db"))
    app.dependency_overrides[get_routes_client] = lambda: DemoRoutesClient()
    app.dependency_overrides[get_pothole_store] = lambda: store
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_analyze_endpoint(client):
    response = client.post("/api/routes/analyze", json={})
    assert response.status_code == 200
    body = response.json()
    assert body["origin"] == "Kolathur, Chennai"
    assert len(body["routes"]) == 3
    assert body["message"] and body["voice"]
    assert body["routes"][0]["traffic_intervals"][1]["speed"] == "SLOW"


def test_analyze_endpoint_maps_client_errors(client):
    class Failing:
        async def compute_routes(self, origin, destination):
            raise RoutesClientError("boom", 404)

    app.dependency_overrides[get_routes_client] = lambda: Failing()
    response = client.post("/api/routes/analyze", json={})
    assert response.status_code == 404
    assert response.json()["detail"] == "boom"


def test_reported_pothole_counts_on_matching_route_only(client):
    # (13.050, 80.210) lies on the Inner Ring demo route only.
    first = client.post("/api/potholes", json={"lat": 13.050, "lng": 80.210})
    assert first.status_code == 201 and first.json() == {"created": True, "total": 1}
    duplicate = client.post("/api/potholes", json={"lat": 13.05005, "lng": 80.21005})
    assert duplicate.json() == {"created": False, "total": 1}

    routes = client.post("/api/routes/analyze", json={}).json()["routes"]
    by_name = {r["name"]: r["potholes"] for r in routes}
    assert by_name == {"via Inner Ring Rd & OMR": 1, "via Mount Road": 0, "via ECR link": 0}


def test_pothole_report_validates_coordinates(client):
    assert client.post("/api/potholes", json={"lat": 120, "lng": 0}).status_code == 422


@pytest.mark.parametrize(
    "question, expected",
    [
        ("Which route has more traffic?", "via Mount Road has the most traffic"),
        ("which route has less traffic", "via ECR link has the least traffic"),
        ("which route is the biggest diversion", "via ECR link is the biggest detour"),
        ("any potholes?", "No potholes have been reported"),
        ("which is the fastest", "via Inner Ring Rd & OMR is the fastest"),
    ],
)
def test_ask_answers_questions(client, question, expected):
    response = client.post("/api/routes/ask", json={"question": question})
    assert response.status_code == 200
    assert expected in response.json()["answer"]
    assert len(response.json()["analysis"]["routes"]) == 3


def test_ask_unknown_question_falls_back_to_summary(client):
    body = client.post("/api/routes/ask", json={"question": "hello there"}).json()
    assert body["answer"] == body["analysis"]["voice"]


def test_geo_decode_and_proximity():
    path = decode_polyline(encode_polyline([(13.0, 80.0), (13.0, 80.01)]))
    assert path == [(13.0, 80.0), (13.0, 80.01)]
    assert count_points_near_path([(13.0001, 80.005), (13.01, 80.005)], path, 25) == 1
