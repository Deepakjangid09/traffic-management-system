"""Smart traffic signal timing optimization."""

MIN_GREEN = 15
MAX_GREEN = 90
CYCLE_TIME = 120


def optimize_signals(lanes: list[dict]) -> list[dict]:
    """
    Example: Lane A = 80 vehicles, Lane B = 15 vehicles
    -> Lane A green ~60s, Lane B green ~15s
    """
    total = sum(l.get("vehicleCount", 0) for l in lanes) or 1
    result = []
    for lane in lanes:
        count = lane.get("vehicleCount", 0)
        ratio = count / total
        green = int(min(MAX_GREEN, max(MIN_GREEN, ratio * CYCLE_TIME * 1.5)))
        result.append({
            "laneId": lane["laneId"],
            "greenTime": green,
            "redTime": CYCLE_TIME - green,
            "vehicleCount": count,
            "currentStatus": "green" if count == max(l.get("vehicleCount", 0) for l in lanes) else "red",
        })
    return result
