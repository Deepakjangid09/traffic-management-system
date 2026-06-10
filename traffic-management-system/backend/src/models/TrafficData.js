const mongoose = require('mongoose');

const trafficDataSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  intersectionId: { type: String, required: true, index: true },
  laneId: { type: String, required: true },
  vehicleCount: { type: Number, default: 0 },
  vehicleBreakdown: {
    cars: { type: Number, default: 0 },
    bikes: { type: Number, default: 0 },
    buses: { type: Number, default: 0 },
    trucks: { type: Number, default: 0 },
    pedestrians: { type: Number, default: 0 },
  },
  enteringCount: { type: Number, default: 0 },
  leavingCount: { type: Number, default: 0 },
  congestionScore: { type: Number, default: 0 },
  congestionLevel: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Low' },
  laneOccupancyPercent: { type: Number, default: 0 },
  averageWaitingTime: { type: Number, default: 0 },
  cameraId: String,
}, { timestamps: true });

module.exports = mongoose.model('TrafficData', trafficDataSchema);
