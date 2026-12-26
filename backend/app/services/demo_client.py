from app.schemas import RawRoute, TrafficInterval

Point = tuple[float, float]

# Rough Kolathur -> OMR corridors (sample data only).
_INNER_RING: list[Point] = [(13.123, 80.215), (13.085, 80.205), (13.050, 80.210), (13.010, 80.215), (12.985, 80.235), (12.950, 80.243), (12.901, 80.228)]
_MOUNT_ROAD: list[Point] = [(13.123, 80.215), (13.090, 80.232), (13.060, 80.250), (13.020, 80.255), (12.985, 80.250), (12.940, 80.245), (12.901, 80.228)]
_ECR_LINK: list[Point] = [(13.123, 80.215), (13.085, 80.250), (13.040, 80.275), (13.000, 80.270), (12.960, 80.262), (12.930, 80.250), (12.901, 80.228)]


def encode_polyline(points: list[Point]) -> str:
    """Google encoded-polyline algorithm (precision 5)."""
    result, prev_lat, prev_lng = [], 0, 0
    for lat, lng in points:
        lat_e, lng_e = round(lat * 1e5), round(lng * 1e5)
        for delta in (lat_e - prev_lat, lng_e - prev_lng):
            delta = ~(delta << 1) if delta < 0 else delta << 1
            while delta >= 0x20:
                result.append(chr((0x20 | (delta & 0x1F)) + 63))
                delta >>= 5
            result.append(chr(delta + 63))
        prev_lat, prev_lng = lat_e, lng_e
    return "".join(result)


class DemoRoutesClient:
    """Offline sample data so the app runs without a Google API key."""

    async def compute_routes(self, origin: str, destination: str) -> list[RawRoute]:
        return [
            RawRoute(
                description="via Inner Ring Rd & OMR",
                duration_seconds=3000,
                static_duration_seconds=2400,
                distance_meters=22800,
                step_count=14,
                encoded_polyline=encode_polyline(_INNER_RING),
                slow_fraction=0.2,
                jam_fraction=0.1,
                traffic_intervals=[
                    TrafficInterval(start_index=0, end_index=2, speed="NORMAL"),
                    TrafficInterval(start_index=2, end_index=3, speed="SLOW"),
                    TrafficInterval(start_index=3, end_index=4, speed="TRAFFIC_JAM"),
                    TrafficInterval(start_index=4, end_index=6, speed="NORMAL"),
                ],
            ),
            RawRoute(
                description="via Mount Road",
                duration_seconds=3600,
                static_duration_seconds=2700,
                distance_meters=25400,
                step_count=11,
                encoded_polyline=encode_polyline(_MOUNT_ROAD),
                slow_fraction=0.3,
                jam_fraction=0.2,
                traffic_intervals=[
                    TrafficInterval(start_index=0, end_index=2, speed="NORMAL"),
                    TrafficInterval(start_index=2, end_index=4, speed="SLOW"),
                    TrafficInterval(start_index=4, end_index=5, speed="TRAFFIC_JAM"),
                    TrafficInterval(start_index=5, end_index=6, speed="NORMAL"),
                ],
            ),
            RawRoute(
                description="via ECR link",
                duration_seconds=3300,
                static_duration_seconds=3000,
                distance_meters=27100,
                step_count=19,
                encoded_polyline=encode_polyline(_ECR_LINK),
                slow_fraction=0.05,
                traffic_intervals=[
                    TrafficInterval(start_index=0, end_index=4, speed="NORMAL"),
                    TrafficInterval(start_index=4, end_index=5, speed="SLOW"),
                    TrafficInterval(start_index=5, end_index=6, speed="NORMAL"),
                ],
            ),
        ]
