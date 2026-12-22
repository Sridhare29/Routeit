import math

EARTH_RADIUS_M = 6_371_000

Point = tuple[float, float]


def decode_polyline(encoded: str) -> list[Point]:
    """Decode a Google encoded polyline (precision 5) into (lat, lng) points."""
    points: list[Point] = []
    index, lat, lng = 0, 0, 0

    def read_value() -> int | None:
        nonlocal index
        result, shift = 0, 0
        while index < len(encoded):
            byte = ord(encoded[index]) - 63
            index += 1
            result |= (byte & 0x1F) << shift
            shift += 5
            if byte < 0x20:
                return ~(result >> 1) if result & 1 else result >> 1
        return None

    while index < len(encoded):
        d_lat, d_lng = read_value(), read_value()
        if d_lat is None or d_lng is None:
            break
        lat += d_lat
        lng += d_lng
        points.append((lat / 1e5, lng / 1e5))
    return points


def _distance_to_segment_m(p: Point, a: Point, b: Point) -> float:
    # Equirectangular projection around p is accurate enough for tens of metres.
    cos_lat = math.cos(math.radians(p[0]))

    def to_xy(q: Point) -> tuple[float, float]:
        return (
            math.radians(q[1] - p[1]) * cos_lat * EARTH_RADIUS_M,
            math.radians(q[0] - p[0]) * EARTH_RADIUS_M,
        )

    ax, ay = to_xy(a)
    bx, by = to_xy(b)
    dx, dy = bx - ax, by - ay
    length_sq = dx * dx + dy * dy
    t = 0.0 if length_sq == 0 else max(0.0, min(1.0, -(ax * dx + ay * dy) / length_sq))
    return math.hypot(ax + t * dx, ay + t * dy)


def count_points_near_path(points: list[Point], path: list[Point], radius_m: float) -> int:
    if len(path) < 2:
        return 0
    return sum(
        1
        for p in points
        if any(_distance_to_segment_m(p, path[i], path[i + 1]) <= radius_m for i in range(len(path) - 1))
    )
