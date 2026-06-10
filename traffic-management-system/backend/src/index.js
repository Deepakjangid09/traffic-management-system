require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const setupSocket = require('./socket');

const trafficRoutes = require('./routes/trafficRoutes');
const signalRoutes = require('./routes/signalRoutes');
const alertRoutes = require('./routes/alertRoutes');
const emergencyRoutes = require('./routes/emergencyRoutes');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL || '*', methods: ['GET', 'POST'] },
});

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.set('io', io);

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'traffic-backend' }));

app.use('/api/traffic', trafficRoutes(io));
app.use('/api/signals', signalRoutes(io));
app.use('/api/alerts', alertRoutes(io));
app.use('/api/emergency', emergencyRoutes(io));

setupSocket(io);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    server.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('DB connection failed:', err.message);
    process.exit(1);
  });
