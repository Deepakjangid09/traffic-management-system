# Resume Project Description

## One-Line Title
**AI-Powered Traffic Management & Congestion Control System**

## Short Description (2-3 lines)
Built an intelligent traffic management platform that processes live CCTV feeds using YOLOv8 computer vision to detect vehicles and pedestrians, calculates real-time congestion scores, and dynamically optimizes traffic signal timing. Developed a React dashboard with Google Maps integration, WebSocket live updates, and LSTM-based traffic prediction using TensorFlow.

## Bullet Points (for resume)

- Designed and implemented a **microservices architecture** with Node.js REST API, Python AI service, React dashboard, and MongoDB, deployed via **Docker** and **Nginx** on **AWS EC2**
- Integrated **YOLOv8** (Ultralytics) with OpenCV for real-time detection of cars, bikes, buses, trucks, and pedestrians from CCTV streams with bounding box visualization
- Engineered a **congestion scoring algorithm** using weighted vehicle counts, lane occupancy percentage, and average waiting time to classify traffic as Low/Medium/High/Critical
- Built **smart traffic signal optimization** that dynamically allocates green-light duration (15–90 sec) proportional to lane vehicle density
- Implemented **emergency vehicle detection** mode that prioritizes routes, triggers green signals, and sends email/dashboard alerts
- Developed a **React.js dashboard** with Tailwind CSS, Chart.js analytics, Socket.io real-time sync, and Google Maps API heatmap monitoring
- Trained **LSTM time-series models** with TensorFlow for 6-hour ahead congestion forecasting and peak-hour prediction
- Created alert system for heavy congestion, accidents, emergency vehicles, and camera failures with email notifications via Nodemailer

## Skills to Highlight
`React` `Node.js` `Python` `YOLOv8` `TensorFlow` `OpenCV` `MongoDB` `Socket.io` `Docker` `AWS` `Google Maps API` `Machine Learning` `Computer Vision`

## Interview Talking Points

1. **Why weighted congestion?** Buses and trucks block lanes longer than bikes — weights reflect road impact.
2. **Signal fairness:** Minimum 15s green prevents starvation; maximum 90s prevents one-lane monopoly.
3. **Real-time sync:** Socket.io pushes updates within 2s of frame processing — no polling delay on dashboard.
4. **Fallback mode:** AI service runs demo detections when GPU/webcam unavailable — useful for development.
