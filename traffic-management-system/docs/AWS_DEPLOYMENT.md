# AWS EC2 Deployment Guide

## Architecture on AWS

```
Internet → Route 53 → ALB (optional) → EC2 (Docker Compose)
                                          ├── Nginx :80/:443
                                          ├── Frontend
                                          ├── Backend :5000
                                          ├── AI Service :8000
                                          └── MongoDB (or Atlas)
```

## Step 1: Launch EC2 Instance

1. AMI: **Ubuntu 22.04 LTS**
2. Instance type: **t3.medium** (minimum for YOLO inference)
3. Storage: 30 GB gp3
4. Security Group inbound rules:
   - SSH (22) — your IP only
   - HTTP (80) — 0.0.0.0/0
   - HTTPS (443) — 0.0.0.0/0
   - Custom TCP 5000, 8000 — optional for debugging

## Step 2: Install Dependencies

```bash
ssh -i your-key.pem ubuntu@<EC2_PUBLIC_IP>

sudo apt update && sudo apt upgrade -y
sudo apt install -y docker.io docker-compose-plugin git
sudo usermod -aG docker ubuntu
newgrp docker
```

## Step 3: Clone & Configure

```bash
git clone <your-repo-url> traffic-system
cd traffic-system/traffic-management-system

# Backend
cp backend/.env.example backend/.env
# Edit: MONGODB_URI, SMTP, etc.

# Frontend build args
export VITE_API_URL=http://<EC2_IP>
export VITE_SOCKET_URL=http://<EC2_IP>
export VITE_GOOGLE_MAPS_API_KEY=<your-key>
```

## Step 4: MongoDB Options

**Option A — Container (dev/small prod):**
Use `docker-compose.yml` as-is.

**Option B — MongoDB Atlas (recommended prod):**
1. Create free cluster at mongodb.com/atlas
2. Whitelist EC2 IP
3. Set `MONGODB_URI=mongodb+srv://user:pass@cluster/traffic_management`

## Step 5: Deploy

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f backend
```

## Step 6: SSL with Nginx + Certbot

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d traffic.yourdomain.com
```

Update `docker/nginx.conf` for HTTPS redirect.

## Step 7: Process Manager (optional bare-metal)

```bash
npm install -g pm2
cd backend && pm2 start src/index.js --name traffic-api
cd ../ai-service && pm2 start "uvicorn main:app --host 0.0.0.0 --port 8000" --name traffic-ai
```

## Monitoring

- **CloudWatch**: CPU, memory, network on EC2
- **Health checks**: `GET /health` on backend and AI service
- **Logs**: `docker compose logs --tail=100`

## Scaling Notes

| Component | Scale Strategy |
|-----------|----------------|
| AI Service | GPU instance (g4dn) for multiple cameras |
| Backend | Horizontal behind ALB + Redis adapter for Socket.io |
| MongoDB | Atlas M10+ with replica set |
| Frontend | S3 + CloudFront static hosting |

## Cost Estimate (monthly)

| Resource | Approx. Cost |
|----------|--------------|
| t3.medium EC2 | ~$30 |
| 30 GB EBS | ~$3 |
| MongoDB Atlas M0 | Free |
| Data transfer | ~$5-15 |

## Troubleshooting

- **YOLO OOM**: Use `yolov8n.pt` (nano) or upgrade instance
- **Camera not found**: Set `CAMERA_SOURCE` to RTSP URL in ai-service `.env`
- **CORS errors**: Set `FRONTEND_URL` in backend `.env`
- **Socket disconnects**: Ensure ALB sticky sessions or Redis adapter
