# System Architecture

## High-Level Architecture

```mermaid
flowchart TB
    subgraph Edge["Edge Layer"]
        CCTV[CCTV Cameras]
        IoT[IoT Traffic Sensors]
    end

    subgraph AI["AI Service - Python"]
        YOLO[YOLOv8 Detector]
        CC[Congestion Calculator]
        SO[Signal Optimizer]
        LSTM[LSTM Predictor]
        LC[Lane Counter]
    end

    subgraph Backend["Backend - Node.js"]
        API[REST API]
        WS[Socket.io]
        CS[Congestion Service]
        AS[Alert Service]
    end

    subgraph Data["Data Layer"]
        Mongo[(MongoDB)]
    end

    subgraph Frontend["Frontend - React"]
        DASH[Live Dashboard]
        MAP[Google Maps]
        CHART[Chart.js Analytics]
    end

    CCTV --> YOLO
    IoT --> API
    YOLO --> CC --> API
    CC --> SO --> API
    API --> Mongo
    WS --> DASH
    API --> WS
    LSTM --> API
    DASH --> MAP
    DASH --> CHART
```

## Data Flow Diagram

```mermaid
sequenceDiagram
    participant Cam as CCTV Camera
    participant AI as AI Service
    participant BE as Backend API
    participant DB as MongoDB
    participant FE as Dashboard

    Cam->>AI: Video frames (2s interval)
    AI->>AI: YOLOv8 detection + counting
    AI->>AI: Congestion score calculation
    AI->>BE: POST /traffic/ingest
    BE->>DB: Store TrafficData
    BE->>FE: Socket.io traffic:update
    AI->>BE: POST /signals/update
    BE->>FE: Socket.io signal:update
    alt Emergency detected
        AI->>BE: POST /emergency
        BE->>FE: Socket.io emergency:triggered
        BE->>BE: Email alert
    end
    FE->>BE: GET /traffic/stats
    FE->>AI: POST /predict
```

## Microservice Architecture

| Service | Port | Responsibility |
|---------|------|----------------|
| `frontend` | 5173/80 | UI, maps, charts, WebSocket client |
| `backend` | 5000 | REST API, business logic, alerts, Socket.io |
| `ai-service` | 8000 | Computer vision, ML inference, signal math |
| `mongodb` | 27017 | Persistent storage |
| `nginx` | 80 | Reverse proxy, SSL termination (prod) |

## Database Schema

### Cameras
```json
{
  "cameraId": "CAM-NORTH",
  "location": { "name": "...", "lat": 28.614, "lng": 77.209, "intersectionId": "INT-001" },
  "status": "online",
  "streamUrl": "rtsp://...",
  "lanes": [{ "laneId": "LANE-A", "direction": "north" }]
}
```

### TrafficData
```json
{
  "timestamp": "2026-06-03T10:00:00Z",
  "intersectionId": "INT-001",
  "laneId": "LANE-A",
  "vehicleCount": 45,
  "vehicleBreakdown": { "cars": 30, "bikes": 8, "buses": 2, "trucks": 3, "pedestrians": 2 },
  "congestionScore": 62,
  "congestionLevel": "High",
  "laneOccupancyPercent": 78,
  "averageWaitingTime": 45
}
```

### SignalControl
```json
{
  "intersectionId": "INT-001",
  "lanes": [{
    "laneId": "LANE-A",
    "greenTime": 60,
    "redTime": 60,
    "currentStatus": "green",
    "vehicleCount": 80
  }],
  "emergencyMode": false
}
```

### Alerts
```json
{
  "alertType": "emergency_vehicle",
  "severity": "critical",
  "message": "Ambulance detected...",
  "intersectionId": "INT-001",
  "acknowledged": false
}
```

## API Architecture

```
Client (React)
    │
    ├── REST ──────────► Express Router
    │                      ├── /api/traffic/*
    │                      ├── /api/signals/*
    │                      ├── /api/alerts/*
    │                      └── /api/emergency
    │
    └── WebSocket ─────► Socket.io
                           ├── traffic:update
                           ├── signal:update
                           ├── congestion:update
                           ├── alert:new
                           └── emergency:triggered

AI Service (Python FastAPI)
    ├── POST /detect/frame
    ├── POST /congestion/calculate
    ├── POST /signals/optimize
    ├── POST /predict
    └── GET  /detection/latest
```

## Real-Time Events (Socket.io)

| Event | Direction | Payload |
|-------|-----------|---------|
| `traffic:update` | Server → Client | TrafficData record |
| `signal:update` | Server → Client | SignalControl document |
| `congestion:update` | Server → Client | Score + level per lane |
| `alert:new` | Server → Client | Alert document |
| `emergency:triggered` | Server → Client | Signal + alert bundle |
