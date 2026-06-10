const mongoose = require('mongoose');

const cameraSchema = new mongoose.Schema({
  cameraId: { type: String, required: true, unique: true },
  location: {
    name: String,
    lat: Number,
    lng: Number,
    intersectionId: String,
  },
  status: { type: String, enum: ['online', 'offline', 'maintenance'], default: 'online' },
  streamUrl: { type: String, required: true },
  lanes: [{ laneId: String, direction: String }],
}, { timestamps: true });

module.exports = mongoose.model('Camera', cameraSchema);
