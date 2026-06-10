const SignalControl = require('../models/SignalControl');
const { optimizeSignalTiming } = require('../services/congestionService');
const { createAlert } = require('../services/alertService');

async function getSignalStatus(req, res) {
  const { intersectionId } = req.query;
  const filter = intersectionId ? { intersectionId } : {};
  const signals = await SignalControl.find(filter);
  res.json({ signals, timestamp: new Date() });
}

async function updateSignals(req, res, io) {
  const { intersectionId, lanes, emergencyMode, emergencyRoute } = req.body;
  let signal = await SignalControl.findOne({ intersectionId });

  if (!signal) {
    signal = new SignalControl({ intersectionId, lanes: [] });
  }

  if (emergencyMode !== undefined) {
    signal.emergencyMode = emergencyMode;
    signal.emergencyRoute = emergencyRoute || null;
    if (emergencyMode && signal.lanes.length) {
      signal.lanes = signal.lanes.map((lane) => ({
        ...lane.toObject(),
        currentStatus: lane.laneId === emergencyRoute ? 'green' : 'red',
        greenTime: lane.laneId === emergencyRoute ? 120 : 0,
      }));
    }
  } else if (lanes && lanes.length) {
    const optimized = optimizeSignalTiming(lanes);
    signal.lanes = optimized.map((opt) => {
      const existing = signal.lanes.find((l) => l.laneId === opt.laneId);
      return {
        laneId: opt.laneId,
        greenTime: opt.greenTime,
        redTime: opt.redTime,
        vehicleCount: opt.vehicleCount,
        currentStatus: existing?.currentStatus || 'red',
        remainingSeconds: opt.greenTime,
      };
    });
  }

  signal.lastUpdated = new Date();
  await signal.save();

  if (io) io.emit('signal:update', signal);
  res.json(signal);
}

async function triggerEmergency(req, res, io) {
  const { intersectionId, routeLaneId, vehicleType, cameraId } = req.body;
  const signal = await SignalControl.findOneAndUpdate(
    { intersectionId },
    {
      emergencyMode: true,
      emergencyRoute: routeLaneId,
      $set: {
        'lanes.$[].currentStatus': 'red',
      },
    },
    { new: true, upsert: true }
  );

  if (signal && routeLaneId) {
    const lane = signal.lanes.find((l) => l.laneId === routeLaneId);
    if (lane) {
      lane.currentStatus = 'green';
      lane.greenTime = 120;
      lane.remainingSeconds = 120;
    }
    await signal.save();
  }

  const alert = await createAlert(
    {
      alertType: 'emergency_vehicle',
      severity: 'critical',
      message: `Emergency vehicle detected (${vehicleType || 'unknown'}) at ${intersectionId}. Route ${routeLaneId} prioritized.`,
      intersectionId,
      laneId: routeLaneId,
      cameraId,
      metadata: { vehicleType },
    },
    io
  );

  if (io) {
    io.emit('emergency:triggered', { signal, alert });
    io.emit('signal:update', signal);
  }

  res.json({ signal, alert });
}

module.exports = { getSignalStatus, updateSignals, triggerEmergency };
