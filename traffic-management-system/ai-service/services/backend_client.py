import httpx
from config import BACKEND_URL


async def post_traffic_data(payload: dict):
    async with httpx.AsyncClient() as client:
        r = await client.post(f"{BACKEND_URL}/api/traffic/ingest", json=payload, timeout=10)
        return r.json()


async def update_signals(intersection_id: str, lanes: list):
    async with httpx.AsyncClient() as client:
        r = await client.post(
            f"{BACKEND_URL}/api/signals/update",
            json={"intersectionId": intersection_id, "lanes": lanes},
            timeout=10,
        )
        return r.json()


async def trigger_emergency(intersection_id: str, route_lane_id: str, vehicle_type: str, camera_id: str):
    async with httpx.AsyncClient() as client:
        r = await client.post(
            f"{BACKEND_URL}/api/emergency",
            json={
                "intersectionId": intersection_id,
                "routeLaneId": route_lane_id,
                "vehicleType": vehicle_type,
                "cameraId": camera_id,
            },
            timeout=10,
        )
        return r.json()
