"""YOLOv8 traffic object detection module."""

from typing import Any

import cv2
import numpy as np

# COCO class mapping for traffic-relevant objects
TRAFFIC_CLASSES = {
    0: "pedestrians",
    1: "bikes",
    2: "cars",
    3: "cars",
    5: "buses",
    7: "trucks",
}

EMERGENCY_KEYWORDS = {"ambulance", "fire truck", "police", "emergency"}

VEHICLE_WEIGHTS = {
    "cars": 1.0,
    "bikes": 0.5,
    "buses": 2.5,
    "trucks": 2.0,
    "pedestrians": 0.3,
}


class YOLODetector:
    def __init__(self, model_path: str = "yolov8n.pt", conf: float = 0.4):
        self.conf = conf
        self.model = None
        self.model_path = model_path
        self._load_model()

    def _load_model(self):
        try:
            from ultralytics import YOLO
            self.model = YOLO(self.model_path)
        except Exception as e:
            print(f"YOLO load warning (demo mode): {e}")
            self.model = None

    def detect(self, frame: np.ndarray) -> dict[str, Any]:
        if self.model is None:
            return self._demo_detection(frame)

        results = self.model(frame, conf=self.conf, verbose=False)[0]
        breakdown = {k: 0 for k in VEHICLE_WEIGHTS}
        detections = []
        emergency = None

        for box in results.boxes:
            cls_id = int(box.cls[0])
            label = results.names[cls_id]
            conf_score = float(box.conf[0])
            x1, y1, x2, y2 = map(int, box.xyxy[0])

            category = self._map_class(cls_id, label)
            if category in breakdown:
                breakdown[category] += 1

            det = {
                "label": label,
                "category": category,
                "confidence": round(conf_score, 2),
                "bbox": [x1, y1, x2, y2],
            }
            detections.append(det)

            if self._is_emergency(label) and emergency is None:
                emergency = {"vehicleType": label, "bbox": [x1, y1, x2, y2], "confidence": conf_score}

        annotated = self._draw_boxes(frame.copy(), detections)
        total = sum(breakdown.values())

        return {
            "detections": detections,
            "vehicleBreakdown": breakdown,
            "vehicleCount": total,
            "emergency": emergency,
            "annotatedFrame": annotated,
        }

    def _map_class(self, cls_id: int, label: str) -> str:
        label_lower = label.lower()
        if "person" in label_lower or cls_id == 0:
            return "pedestrians"
        if "bicycle" in label_lower or "motorcycle" in label_lower:
            return "bikes"
        if "bus" in label_lower:
            return "buses"
        if "truck" in label_lower:
            return "trucks"
        if cls_id in TRAFFIC_CLASSES:
            return TRAFFIC_CLASSES[cls_id]
        return "cars"

    def _is_emergency(self, label: str) -> bool:
        return any(kw in label.lower() for kw in EMERGENCY_KEYWORDS)

    def _draw_boxes(self, frame: np.ndarray, detections: list) -> np.ndarray:
        colors = {
            "cars": (0, 255, 0),
            "bikes": (255, 165, 0),
            "buses": (255, 0, 255),
            "trucks": (0, 165, 255),
            "pedestrians": (255, 255, 0),
        }
        for d in detections:
            x1, y1, x2, y2 = d["bbox"]
            color = colors.get(d["category"], (255, 255, 255))
            cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
            text = f"{d['label']} {d['confidence']:.0%}"
            cv2.putText(frame, text, (x1, y1 - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
        return frame

    def _demo_detection(self, frame: np.ndarray) -> dict[str, Any]:
        """Simulated detections when YOLO model unavailable."""
        import random
        h, w = frame.shape[:2]
        breakdown = {
            "cars": random.randint(5, 25),
            "bikes": random.randint(2, 10),
            "buses": random.randint(0, 2),
            "trucks": random.randint(1, 5),
            "pedestrians": random.randint(3, 12),
        }
        detections = []
        for cat, count in breakdown.items():
            for _ in range(min(count, 3)):
                x1, y1 = random.randint(0, w - 80), random.randint(0, h - 80)
                detections.append({
                    "label": cat,
                    "category": cat,
                    "confidence": round(random.uniform(0.6, 0.95), 2),
                    "bbox": [x1, y1, x1 + 70, y1 + 50],
                })
        annotated = self._draw_boxes(frame.copy(), detections)
        return {
            "detections": detections,
            "vehicleBreakdown": breakdown,
            "vehicleCount": sum(breakdown.values()),
            "emergency": None,
            "annotatedFrame": annotated,
        }
