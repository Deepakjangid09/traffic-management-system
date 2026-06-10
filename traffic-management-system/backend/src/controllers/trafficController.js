const TrafficData = require('../models/TrafficData');
const Camera = require('../models/Camera');
const { calculateCongestionScore, getCongestionLevel } = require('../services/congestionService');

async function getLiveTraffic(req, res) {
  const { intersectionId } = req.query;
  const filter = intersectionId ? { intersectionId } : {};
  const latest = await TrafficData.aggregate([
    { $match: filter },
    { $sort: { timestamp: -1 } },
    {
      $group: {
        _id: '$laneId',
        doc: { $first: '$$ROOT' },
      },
    },
  ]);
  const lanes = latest.map((l) => l.doc);
  const cameras = await Camera.find(filter.intersectionId ? { 'location.intersectionId': intersectionId } : {});
  res.json({ lanes, cameras, timestamp: new Date() });
}

async function getTrafficStats(req, res) {
  const { intersectionId, hours = 24 } = req.query;
  const since = new Date(Date.now() - parseInt(hours, 10) * 3600000);
  const filter = { timestamp: { $gte: since } };
  if (intersectionId) filter.intersectionId = intersectionId;

  const stats = await TrafficData.aggregate([
    { $match: filter },
    {
      $group: {
        _id: { hour: { $hour: '$timestamp' }, laneId: '$laneId' },
        avgCongestion: { $avg: '$congestionScore' },
        totalVehicles: { $sum: '$vehicleCount' },
        maxCongestion: { $max: '$congestionScore' },
      },
    },
    { $sort: { '_id.hour': 1 } },
  ]);

  const summary = await TrafficData.aggregate([
    { $match: filter },
    {
      $group: {
        _id: '$intersectionId',
        totalVehicles: { $sum: '$vehicleCount' },
        avgCongestion: { $avg: '$congestionScore' },
        peakCongestion: { $max: '$congestionScore' },
      },
    },
  ]);

  res.json({ stats, summary, periodHours: hours });
}

async function ingestTrafficData(req, res, io) {
  const payload = req.body;
  const score = calculateCongestionScore({
    vehicleCount: payload.vehicleCount,
    breakdown: payload.vehicleBreakdown,
    averageWaitingTime: payload.averageWaitingTime,
    laneOccupancyPercent: payload.laneOccupancyPercent,
  });
  const level = getCongestionLevel(score);

  const record = await TrafficData.create({
    ...payload,
    congestionScore: score,
    congestionLevel: level,
  });

  if (io) {
    io.emit('traffic:update', record);
    io.emit('congestion:update', {
      intersectionId: record.intersectionId,
      laneId: record.laneId,
      congestionScore: score,
      congestionLevel: level,
    });
  }

  res.status(201).json(record);
}

module.exports = { getLiveTraffic, getTrafficStats, ingestTrafficData };
