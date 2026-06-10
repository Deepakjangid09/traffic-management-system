"""
AI Traffic Management Service
- YOLOv8 detection
- Congestion scoring
- Signal optimization
- LSTM predictions
"""

import asyncio
import base64
from contextlib import asynccontextmanager

import cv2
import numpy as np
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from config import CAMERA_SOURCE, CONFIDENCE_THRESHOLD, INTERSECTION_ID, MODEL_PATH, PROCESS_INTERVAL_SEC
from congestion.calculator import calculate_congestion
from counting.lane_counter import LaneCounter
from detection.yolo_detector import YOLODetector
from prediction.lstm_model import TrafficPredictor
from services.backend_client import post_traffic_data, trigger_emergency, update_signals
from signals.optimizer import optimize_signals

detector = YOLODetector(MODEL_PATH, CONFIDENCE_THRESHOLD)
predictor = TrafficPredictor()
lane_counter = LaneCounter()
processing_task = None
latest_frame_b64 = None


class LaneInput(BaseModel):
    laneId: str
    vehicleCount: int


class PredictRequest(BaseModel):
    historicalCounts: list[float]
    hoursAhead: int = 6


@asynccontextmanager
async def lifespan(app: FastAPI):
    global processing_task
    processing_task = asyncio.create_task(process_camera_loop())
    yield
    if processing_task:
        processing_task.cancel()


app = FastAPI(title="Traffic AI Service", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


def frame_to_b64(frame: np.ndarray) -> str:
    _, buf = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 70])
    return base64.b64encode(buf).decode("utf-8")


@app.get("/health")
def health():
    return {"status": "ok", "service": "traffic-ai"}


@app.get("/detection/latest")
def latest_detection():
    return {"frame": latest_frame_b64, "intersectionId": INTERSECTION_ID}


@app.post("/detect/frame")
async def detect_frame(file: UploadFile = File(...)):
    contents = await file.read()
    arr = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    result = detector.detect(frame)
    global latest_frame_b64
    latest_frame_b64 = frame_to_b64(result["annotatedFrame"])
    congestion = calculate_congestion(
        result["vehicleCount"],
        result["vehicleBreakdown"],
        lane_occupancy_percent=min(100, result["vehicleCount"] * 1.2),
    )
    return {**result, **congestion, "frame": latest_frame_b64}


@app.post("/congestion/calculate")
def congestion_calc(
    vehicleCount: int,
    laneOccupancyPercent: float = 0,
    averageWaitingTime: float = 0,
):
    return calculate_congestion(vehicleCount, None, averageWaitingTime, laneOccupancyPercent)


@app.post("/signals/optimize")
def signal_optimize(lanes: list[LaneInput]):
    return {"lanes": optimize_signals([l.model_dump() for l in lanes])}


@app.post("/predict")
def predict_traffic(req: PredictRequest):
    return predictor.predict(req.historicalCounts, req.hoursAhead)


@app.post("/predict/train")
def train_model(data: list[float]):
    return predictor.train(data)


async def process_camera_loop():
    global latest_frame_b64
    source = int(CAMERA_SOURCE) if CAMERA_SOURCE.isdigit() else CAMERA_SOURCE
    cap = cv2.VideoCapture(source)
    if not cap.isOpened():
        print("Camera unavailable - using synthetic frames")
        cap = None

    lane_ids = ["LANE-A", "LANE-B", "LANE-C", "LANE-D"]
    prev_centroids = {}

    while True:
        try:
            if cap and cap.isOpened():
                ret, frame = cap.read()
                if not ret:
                    await asyncio.sleep(PROCESS_INTERVAL_SEC)
                    continue
            else:
                frame = np.zeros((480, 640, 3), dtype=np.uint8)
                cv2.putText(frame, "DEMO MODE - No Camera", (120, 240), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 255), 2)

            result = detector.detect(frame)
            latest_frame_b64 = frame_to_b64(result["annotatedFrame"])

            for i, lane_id in enumerate(lane_ids):
                lane_dets = result["detections"][i::4] if result["detections"] else []
                count_data = lane_counter.update(lane_id, lane_dets, prev_centroids)
                occupancy = min(100, count_data["vehicleCount"] * 2.5)
                waiting = count_data["vehicleCount"] * 0.8
                congestion = calculate_congestion(
                    count_data["vehicleCount"],
                    result["vehicleBreakdown"],
                    waiting,
                    occupancy,
                )

                await post_traffic_data({
                    "intersectionId": INTERSECTION_ID,
                    "laneId": lane_id,
                    "vehicleCount": count_data["vehicleCount"],
                    "vehicleBreakdown": result["vehicleBreakdown"],
                    "enteringCount": count_data["enteringCount"],
                    "leavingCount": count_data["leavingCount"],
                    "laneOccupancyPercent": occupancy,
                    "averageWaitingTime": waiting,
                    "congestionScore": congestion["congestionScore"],
                    "congestionLevel": congestion["congestionLevel"],
                    "cameraId": f"CAM-{lane_id}",
                })

            lane_counts = [{"laneId": lid, "vehicleCount": lane_counter.counts[lid]["current"]} for lid in lane_ids]
            optimized = optimize_signals(lane_counts)
            await update_signals(INTERSECTION_ID, optimized)

            if result.get("emergency"):
                em = result["emergency"]
                await trigger_emergency(
                    INTERSECTION_ID,
                    "LANE-A",
                    em.get("vehicleType", "emergency"),
                    "CAM-NORTH",
                )

            await asyncio.sleep(PROCESS_INTERVAL_SEC)
        except asyncio.CancelledError:
            break
        except Exception as e:
            print(f"Processing error: {e}")
            await asyncio.sleep(PROCESS_INTERVAL_SEC)

    if cap:
        cap.release()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
