require('dotenv').config();
const mongoose = require('mongoose');
const Camera = require('../models/Camera');
const SignalControl = require('../models/SignalControl');
const TrafficData = require('../models/TrafficData');

const INTERSECTION = 'INT-001';

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/traffic_management');

  await Camera.deleteMany({});
  await SignalControl.deleteMany({});
  await TrafficData.deleteMany({});

  await Camera.create([
    {
      cameraId: 'CAM-NORTH',
      location: { name: 'Main St & 5th Ave - North', lat: 28.6139, lng: 77.209, intersectionId: INTERSECTION },
      streamUrl: '0',
      lanes: [{ laneId: 'LANE-A', direction: 'north' }, { laneId: 'LANE-B', direction: 'south' }],
    },
    {
      cameraId: 'CAM-EAST',
      location: { name: 'Main St & 5th Ave - East', lat: 28.6142, lng: 77.2095, intersectionId: INTERSECTION },
      streamUrl: '0',
      lanes: [{ laneId: 'LANE-C', direction: 'east' }, { laneId: 'LANE-D', direction: 'west' }],
    },
  ]);

  await SignalControl.create({
    intersectionId: INTERSECTION,
    name: 'Main Street Intersection',
    location: { lat: 28.614, lng: 77.2092 },
    lanes: [
      { laneId: 'LANE-A', greenTime: 60, redTime: 60, currentStatus: 'green', vehicleCount: 80 },
      { laneId: 'LANE-B', greenTime: 15, redTime: 105, currentStatus: 'red', vehicleCount: 15 },
      { laneId: 'LANE-C', greenTime: 30, redTime: 90, currentStatus: 'red', vehicleCount: 40 },
      { laneId: 'LANE-D', greenTime: 25, redTime: 95, currentStatus: 'red', vehicleCount: 22 },
    ],
  });

  const lanes = ['LANE-A', 'LANE-B', 'LANE-C', 'LANE-D'];
  for (let h = 0; h < 24; h++) {
    for (const laneId of lanes) {
      const count = Math.floor(20 + Math.random() * 60);
      await TrafficData.create({
        timestamp: new Date(Date.now() - (24 - h) * 3600000),
        intersectionId: INTERSECTION,
        laneId,
        vehicleCount: count,
        vehicleBreakdown: { cars: count * 0.6, bikes: count * 0.2, buses: 2, trucks: 3, pedestrians: 5 },
        congestionScore: Math.min(100, count + h * 2),
        congestionLevel: count > 60 ? 'High' : 'Medium',
        laneOccupancyPercent: count * 0.8,
        averageWaitingTime: count * 0.5,
      });
    }
  }

  console.log('Seed complete');
  await mongoose.disconnect();
}

seed().catch(console.error);
