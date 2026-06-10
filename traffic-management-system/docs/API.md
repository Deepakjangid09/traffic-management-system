# API Reference

Base URL: `http://localhost:5000`

## Traffic

### GET /api/traffic/live

Returns latest traffic data per lane.

**Query:** `intersectionId` (optional)

**Response:**
```json
{
  "lanes": [{ "laneId": "LANE-A", "vehicleCount": 45, "congestionLevel": "High" }],
  "cameras": [],
  "timestamp": "2026-06-03T10:00:00.000Z"
}
```

### GET /api/traffic/stats

Historical traffic analytics.

**Query:** `intersectionId`, `hours` (default 24)

### POST /api/traffic/ingest

Ingest traffic detection from AI service.

**Body:**
```json
{
  "intersectionId": "INT-001",
  "laneId": "LANE-A",
  "vehicleCount": 45,
  "vehicleBreakdown": { "cars": 30, "bikes": 8 },
  "laneOccupancyPercent": 75,
  "averageWaitingTime": 40
}
```

## Signals

### GET /api/signals/status

**Query:** `intersectionId`

### POST /api/signals/update

```json
{
  "intersectionId": "INT-001",
  "lanes": [
    { "laneId": "LANE-A", "vehicleCount": 80 },
    { "laneId": "LANE-B", "vehicleCount": 15 }
  ]
}
```

## Emergency

### POST /api/emergency

```json
{
  "intersectionId": "INT-001",
  "routeLaneId": "LANE-A",
  "vehicleType": "ambulance",
  "cameraId": "CAM-NORTH"
}
```

## Alerts

### GET /api/alerts

**Query:** `severity`, `acknowledged`, `limit`

### PATCH /api/alerts/:id/acknowledge

## AI Service (port 8000)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/detect/frame` | POST | Upload image for YOLO detection |
| `/congestion/calculate` | POST | Calculate congestion score |
| `/signals/optimize` | POST | Optimize green times |
| `/predict` | POST | LSTM traffic forecast |
| `/detection/latest` | GET | Latest annotated frame (base64) |
