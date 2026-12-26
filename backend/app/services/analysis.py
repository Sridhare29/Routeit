import math

from app.schemas import RawRoute, RouteAnalysis, RouteOption, TrafficLevel
from app.services.geo import Point, count_points_near_path, decode_polyline

TURN_WEIGHT = 0.25  # score minutes per navigation step
DISTANCE_WEIGHT = 0.25  # score minutes per km
POTHOLE_WEIGHT = 0.5  # score minutes per reported pothole on the route
POTHOLE_RADIUS_M = 25
DETOUR_NOTICE_KM = 0.5


def _minutes(seconds: int) -> int:
    return max(1, math.ceil(seconds / 60))


def classify_traffic(route: RawRoute) -> TrafficLevel:
    """Classify a route using both traffic segments and its delay."""
    congestion = route.jam_fraction + 0.5 * route.slow_fraction
    delay_ratio = (route.duration_seconds - route.static_duration_seconds) / max(
        route.static_duration_seconds, 1
    )
    if congestion >= 0.25 or delay_ratio >= 0.3:
        return TrafficLevel.HEAVY
    if congestion >= 0.1 or delay_ratio >= 0.1:
        return TrafficLevel.MODERATE
    return TrafficLevel.LIGHT


def _score(option: RouteOption) -> float:
    return (
        option.duration_minutes
        + TURN_WEIGHT * option.turns
        + DISTANCE_WEIGHT * option.distance_km
        + POTHOLE_WEIGHT * option.potholes
    )


def _to_option(index: int, route: RawRoute, potholes: list[Point]) -> RouteOption:
    duration = _minutes(route.duration_seconds)
    typical = _minutes(route.static_duration_seconds)
    pothole_count = (
        count_points_near_path(potholes, decode_polyline(route.encoded_polyline), POTHOLE_RADIUS_M)
        if potholes
        else 0
    )
    return RouteOption(
        id=index,
        name=route.description or f"Route {index + 1}",
        duration_minutes=duration,
        typical_duration_minutes=typical,
        traffic_delay_minutes=max(0, duration - typical),
        distance_km=round(route.distance_meters / 1000, 1),
        turns=route.step_count,
        potholes=pothole_count,
        traffic=classify_traffic(route),
        tags=[],
        encoded_polyline=route.encoded_polyline,
        traffic_intervals=route.traffic_intervals,
    )


def _tag(options: list[RouteOption]) -> None:
    def add(tag: str, key) -> None:
        best = min(key(option) for option in options)
        for option in options:
            if key(option) == best:
                option.tags.append(tag)

    add("fastest", lambda option: option.duration_minutes)
    add("shortest", lambda option: option.distance_km)
    add("easiest", lambda option: option.turns)


def _describe(option: RouteOption) -> str:
    text = (
        f"{option.name}: {option.duration_minutes} min, {option.distance_km} km, "
        f"{option.traffic.value} traffic"
    )
    if option.traffic_delay_minutes:
        text += f" (+{option.traffic_delay_minutes} min delay)"
    if option.potholes:
        text += f", {option.potholes} reported pothole{'s' if option.potholes != 1 else ''}"
    if option.detour_km >= DETOUR_NOTICE_KM:
        text += f", {option.detour_km} km longer than the shortest"
    return text


def _build_messages(
    origin: str, destination: str, options: list[RouteOption], best: RouteOption
) -> tuple[str, str]:
    lines = [
        f"{origin} → {destination}",
        f"Recommended: {_describe(best)}"
        + (f" – {', '.join(best.tags)} route" if best.tags else ""),
    ]
    alternatives = [option for option in options if option.id != best.id]
    if alternatives:
        lines.append("Alternatives:")
        lines += [
            f"• {_describe(option)}"
            + (f" [{', '.join(option.tags)}]" if option.tags else "")
            for option in alternatives
        ]
    message = "\n".join(lines)

    voice = (
        f"Best route from {origin} to {destination} is {best.name}. "
        f"It takes {best.duration_minutes} minutes for {best.distance_km} kilometres "
        f"with {best.traffic.value} traffic"
    )
    if best.traffic_delay_minutes:
        voice += f", adding about {best.traffic_delay_minutes} minutes of delay"
    voice += "."
    if best.potholes:
        voice += f" It has {best.potholes} reported pothole{'s' if best.potholes != 1 else ''}."
    if alternatives:
        fastest_alt = min(alternatives, key=lambda option: option.duration_minutes)
        voice += (
            f" The alternative {fastest_alt.name} takes {fastest_alt.duration_minutes} minutes "
            f"with {fastest_alt.traffic.value} traffic."
        )
    return message, voice


def analyze_routes(
    origin: str,
    destination: str,
    raw_routes: list[RawRoute],
    potholes: list[Point] | None = None,
) -> RouteAnalysis:
    """Convert provider routes into scored options and a written/spoken summary."""
    if not raw_routes:
        raise ValueError("No routes to analyze")
    options = [
        _to_option(index, route, potholes or [])
        for index, route in enumerate(raw_routes)
    ]
    shortest_distance = min(option.distance_km for option in options)
    for option in options:
        option.detour_km = round(option.distance_km - shortest_distance, 1)
    _tag(options)
    best = min(options, key=_score)
    message, voice = _build_messages(origin, destination, options, best)
    return RouteAnalysis(
        origin=origin,
        destination=destination,
        routes=options,
        recommended_id=best.id,
        message=message,
        voice=voice,
    )
