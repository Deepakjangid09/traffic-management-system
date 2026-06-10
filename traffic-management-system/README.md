# AI-Powered Traffic Management & Congestion Control System

An intelligent full-stack traffic management platform that uses **live CCTV feeds**, **YOLOv8 object detection**, **IoT-style sensors**, and **LSTM predictions** to monitor congestion and optimize traffic signals in real time.

![Stack](https://img.shields.io/badge/React-18-blue) ![Node](https://img.shields.io/badge/Node.js-20-green) ![Python](https://img.shields.io/badge/Python-3.11-yellow) ![YOLOv8](https://img.shields.io/badge/YOLOv8-Ultralytics-orange)

## Features

| Feature | Description |
|---------|-------------|
| Live Traffic Detection | YOLOv8 detects cars, bikes, buses, trucks, pedestrians with bounding boxes |
| Vehicle Counting | Lane-wise entry/exit counts and totals |
| Congestion Scoring | Weighted formula → Low / Medium / High / Critical |
| Smart Signals | Dynamic green/red timing based on lane density |
| Emergency Mode | Ambulance/fire/police detection → route prioritization |
| Live Dashboard | React + Tailwind + Chart.js + Socket.io |
| Map Monitoring | Google Maps with density circles & emergency routes |
| LSTM Prediction | TensorFlow time-series congestion forecasting |
| Alerts | Email + dashboard notifications for congestion/emergencies |

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- MongoDB 7+
- (Optional) Webcam for live detection
- Google Maps API key for map view

### 1. MongoDB

```bash
# Using Docker
docker run -d -p 27017:27017 --name mongo mongo:7
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed    # optional demo data
npm run dev
```

### 3. AI Service

```bash
cd ai-service
python -m venv venv
# Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```

### 4. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open **http://localhost:5173**

### Docker (All Services)

```bash
docker-compose up --build
```

- Dashboard: http://localhost:5173
- API: http://localhost:5000
- AI: http://localhost:8000
- Nginx proxy: http://localhost:80

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/traffic/live` | Live lane traffic data |
| GET | `/api/traffic/stats` | Historical analytics |
| POST | `/api/traffic/ingest` | Ingest detection data |
| GET | `/api/signals/status` | Signal states |
| POST | `/api/signals/update` | Update signal timing |
| GET | `/api/alerts` | List alerts |
| POST | `/api/emergency` | Trigger emergency mode |

## Congestion Formula

```
Score = min(100, (Weighted Vehicles × 0.5) + (Wait Time / 120 × 30) + (Occupancy % × 0.4))
```

**Weights:** Car=1.0, Bike=0.5, Bus=2.5, Truck=2.0, Pedestrian=0.3

## Signal Optimization Example

| Lane | Vehicles | Green Time |
|------|----------|------------|
| Lane A | 80 | ~60 sec |
| Lane B | 15 | ~15 sec |

## Project Structure

```
traffic-management-system/
├── backend/          # Node.js + Express + Socket.io + MongoDB
├── ai-service/       # Python + YOLOv8 + LSTM + OpenCV
├── frontend/         # React + Tailwind + Chart.js
├── docker/           # Nginx config
├── docs/             # Architecture & deployment guides
└── docker-compose.yml
```

## Documentation

- [System Architecture](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [AWS Deployment](docs/AWS_DEPLOYMENT.md)
- [Resume Description](docs/RESUME_PROJECT.md)
- [GitHub Documentation](docs/GITHUB_DOCUMENTATION.md)

## Tech Stack

**Frontend:** React, Tailwind CSS, Chart.js, Socket.io Client, Google Maps API  
**Backend:** Node.js, Express, Socket.io, MongoDB, Nodemailer  
**AI/ML:** Python, OpenCV, YOLOv8, TensorFlow, LSTM  
**DevOps:** Docker, Nginx, AWS EC2

## License

MIT
