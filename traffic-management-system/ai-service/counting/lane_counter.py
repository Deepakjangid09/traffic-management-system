"""Lane-wise vehicle counting with entry/exit tracking."""

from collections import defaultdict


class LaneCounter:
    def __init__(self, lane_regions: dict | None = None):
        self.counts = defaultdict(lambda: {"entering": 0, "leaving": 0, "current": 0})
        self.lane_regions = lane_regions or {}

    def update(self, lane_id: str, detections: list, prev_centroids: dict) -> dict:
        entering = 0
        leaving = 0
        current = len([d for d in detections if self._in_lane(d, lane_id)])

        for det in detections:
            cx = (det["bbox"][0] + det["bbox"][2]) // 2
            cy = (det["bbox"][1] + det["bbox"][3]) // 2
            key = (cx // 20, cy // 20)
            if key not in prev_centroids.get(lane_id, set()):
                entering += 1
            prev_centroids.setdefault(lane_id, set()).add(key)

        self.counts[lane_id]["entering"] += entering
        self.counts[lane_id]["leaving"] += leaving
        self.counts[lane_id]["current"] = current

        return {
            "laneId": lane_id,
            "vehicleCount": current,
            "enteringCount": self.counts[lane_id]["entering"],
            "leavingCount": self.counts[lane_id]["leaving"],
        }

    def _in_lane(self, det: dict, lane_id: str) -> bool:
        return True  # Simplified; extend with ROI polygons per lane

    def get_totals(self) -> dict:
        total = sum(c["current"] for c in self.counts.values())
        return {"totalVehicles": total, "lanes": dict(self.counts)}
