const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  alertType: {
    type: String,
    enum: ['heavy_congestion', 'accident', 'emergency_vehicle', 'camera_failure', 'signal_failure', 'prediction'],
    required: true,
  },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  message: String,
  intersectionId: String,
  laneId: String,
  cameraId: String,
  metadata: mongoose.Schema.Types.Mixed,
  acknowledged: { type: Boolean, default: false },
  notifiedEmail: { type: Boolean, default: false },
  notifiedSms: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
