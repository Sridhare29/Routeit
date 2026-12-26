from app.schemas import RouteAnalysis, RouteOption, TrafficLevel

_LEVEL_RANK = {TrafficLevel.LIGHT: 0, TrafficLevel.MODERATE: 1, TrafficLevel.HEAVY: 2}
_BEST_WORDS = ("less", "least", "lowest", "lightest", "fewer", "fewest", "avoid", "smooth", "better", "clear")


def _plural(n: int, word: str) -> str:
    return f"{n} {word}{'' if n == 1 else 's'}"


def _any(text: str, words: tuple[str, ...]) -> bool:
    return any(w in text for w in words)


def _extreme(routes: list[RouteOption], key, want_best: bool) -> tuple[RouteOption, RouteOption, bool]:
    """Returns (picked, opposite, all_equal)."""
    best = min(routes, key=key)
    worst = max(routes, key=key)
    equal = key(best) == key(worst)
    return (best, worst, equal) if want_best else (worst, best, equal)


def _answer_traffic(routes: list[RouteOption], want_best: bool) -> str:
    def key(r: RouteOption):
        return (_LEVEL_RANK[r.traffic], r.traffic_delay_minutes)

    picked, other, equal = _extreme(routes, key, want_best)
    if equal:
        return "All routes have similar traffic right now."
    detail = f"{picked.traffic.value} traffic with {_plural(picked.traffic_delay_minutes, 'minute')} of delay"
    other_detail = f"{other.traffic.value} traffic, {_plural(other.traffic_delay_minutes, 'minute')} delay"
    if want_best:
        return f"{picked.name} has the least traffic: {detail}. The busiest is {other.name} with {other_detail}."
    return f"{picked.name} has the most traffic: {detail}. The clearest is {other.name} with {other_detail}."


def _answer_potholes(routes: list[RouteOption], want_best: bool) -> str:
    picked, other, equal = _extreme(routes, lambda r: r.potholes, want_best)
    if equal:
        if picked.potholes == 0:
            return "No potholes have been reported on any of these routes."
        return f"All routes have {_plural(picked.potholes, 'reported pothole')}."
    if want_best:
        return (
            f"{picked.name} has the fewest potholes: {_plural(picked.potholes, 'reported pothole')}. "
            f"{other.name} has {other.potholes}."
        )
    return (
        f"{picked.name} has the most potholes: {_plural(picked.potholes, 'reported pothole')}. "
        f"The smoothest is {other.name} with {other.potholes}."
    )


def _answer_detour(routes: list[RouteOption], want_best: bool) -> str:
    picked, other, equal = _extreme(routes, lambda r: r.detour_km, want_best)
    if equal:
        return "All routes cover about the same distance, so there is no real detour."
    if want_best:
        return f"{picked.name} is the most direct route at {picked.distance_km} kilometres."
    return (
        f"{picked.name} is the biggest detour: {picked.detour_km} kilometres longer than "
        f"the shortest route, {other.name}."
    )


def _answer_fastest(routes: list[RouteOption]) -> str:
    best = min(routes, key=lambda r: r.duration_minutes)
    return f"{best.name} is the fastest at {best.duration_minutes} minutes."


def _answer_shortest(routes: list[RouteOption]) -> str:
    best = min(routes, key=lambda r: r.distance_km)
    return f"{best.name} is the shortest at {best.distance_km} kilometres."


def answer_question(question: str, analysis: RouteAnalysis) -> str:
    """Answer common route questions using the latest analysis."""
    normalized_question = question.lower()
    routes = analysis.routes
    want_best = _any(normalized_question, _BEST_WORDS)

    if _any(normalized_question, ("pothole", "road condition", "bad road", "bump", "damage")):
        return _answer_potholes(routes, want_best)
    if _any(normalized_question, ("traffic", "jam", "congest", "crowd", "busy")):
        return _answer_traffic(routes, want_best)
    if _any(normalized_question, ("detour", "divert", "diversion", "deviat", "extra distance", "longer")):
        return _answer_detour(routes, want_best)
    if _any(normalized_question, ("shortest", "distance", "nearest", "closest")):
        return _answer_shortest(routes)
    if _any(normalized_question, ("fastest", "quick", "how long", "duration", "time", "minutes")):
        return _answer_fastest(routes)
    return analysis.voice
