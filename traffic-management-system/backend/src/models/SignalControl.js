const mongoose = require('mongoose');

const laneSignalSchema = new mongoose.Schema({
  laneId: String,
  greenTime: { type: Number, default: 30 },
  redTime: { type: Number, default: 30 },
  currentStatus: { type: String, enum: ['green', 'red', 'yellow'], default: 'red' },
  remainingSeconds: { type: Number, default: 0 },
  vehicleCount: { type: Number, default: 0 },
});

const signalControlSchema = new mongoose.Schema({
  intersectionId: { type: String, required: true, unique: true },
  name: String,
  location: { lat: Number, lng: Number },
  lanes: [laneSignalSchema],
  emergencyMode: { type: Boolean, default: false },
  emergencyRoute: String,
  cycleTime: { type: Number, default: 120 },
  lastUpdated: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('SignalControl', signalControlSchema);
