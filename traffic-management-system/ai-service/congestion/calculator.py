"""Congestion score calculation engine."""

from detection.yolo_detector import VEHICLE_WEIGHTS


def weighted_count(breakdown: dict) -> float:
    return sum(breakdown.get(k, 0) * w for k, w in VEHICLE_WEIGHTS.items())


def calculate_congestion(
    vehicle_count: int,
    breakdown: dict | None = None,
    average_waiting_time: float = 0,
    lane_occupancy_percent: float = 0,
) -> dict:
    weighted = weighted_count(breakdown) if breakdown else vehicle_count
    waiting_factor = min(average_waiting_time / 120, 1) * 30
    occupancy_factor = (lane_occupancy_percent / 100) * 40
    vehicle_factor = min(weighted * 0.5, 50)
    score = round(min(100, max(0, vehicle_factor + waiting_factor + occupancy_factor)))

    if score < 25:
        level = "Low"
    elif score < 50:
        level = "Medium"
    elif score < 75:
        level = "High"
    else:
        level = "Critical"

    return {
        "congestionScore": score,
        "congestionLevel": level,
        "weightedVehicles": round(weighted, 1),
    }
