"""Alert generation for congestion, emergencies, and camera failures."""

import httpx

from config import BACKEND_URL


async def send_alert(alert_type: str, severity: str, message: str, **kwargs):
    payload = {
        "alertType": alert_type,
        "severity": severity,
        "message": message,
        **kwargs,
    }
    try:
        async with httpx.AsyncClient() as client:
            await client.post(f"{BACKEND_URL}/api/alerts/ingest", json=payload, timeout=5)
    except Exception:
        pass


def check_congestion_alert(score: int, level: str, intersection_id: str, lane_id: str):
    if level in ("High", "Critical"):
        return {
            "alertType": "heavy_congestion",
            "severity": "critical" if level == "Critical" else "high",
            "message": f"{level} congestion (score {score}) on {lane_id}",
            "intersectionId": intersection_id,
            "laneId": lane_id,
        }
    return None
