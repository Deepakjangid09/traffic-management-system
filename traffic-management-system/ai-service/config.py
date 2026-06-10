import os
from dotenv import load_dotenv

load_dotenv()

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000")
CAMERA_SOURCE = os.getenv("CAMERA_SOURCE", "0")
INTERSECTION_ID = os.getenv("INTERSECTION_ID", "INT-001")
MODEL_PATH = os.getenv("MODEL_PATH", "yolov8n.pt")
CONFIDENCE_THRESHOLD = float(os.getenv("CONFIDENCE_THRESHOLD", "0.4"))
PROCESS_INTERVAL_SEC = float(os.getenv("PROCESS_INTERVAL_SEC", "2"))
