const VEHICLE_WEIGHTS = {
  cars: 1.0,
  bikes: 0.5,
  buses: 2.5,
  trucks: 2.0,
  pedestrians: 0.3,
};

function weightedVehicleCount(breakdown = {}) {
  return Object.entries(VEHICLE_WEIGHTS).reduce(
    (sum, [type, weight]) => sum + (breakdown[type] || 0) * weight,
    0
  );
}

function calculateCongestionScore({ vehicleCount, breakdown, averageWaitingTime = 0, laneOccupancyPercent = 0 }) {
  const weighted = breakdown ? weightedVehicleCount(breakdown) : vehicleCount;
  const waitingFactor = Math.min(averageWaitingTime / 120, 1) * 30;
  const occupancyFactor = (laneOccupancyPercent / 100) * 40;
  const vehicleFactor = Math.min(weighted * 0.5, 50);
  const score = Math.round(vehicleFactor + waitingFactor + occupancyFactor);
  return Math.min(100, Math.max(0, score));
}

function getCongestionLevel(score) {
  if (score < 25) return 'Low';
  if (score < 50) return 'Medium';
  if (score < 75) return 'High';
  return 'Critical';
}

function optimizeSignalTiming(lanes) {
  const totalVehicles = lanes.reduce((s, l) => s + (l.vehicleCount || 0), 0) || 1;
  const MIN_GREEN = 15;
  const MAX_GREEN = 90;
  const CYCLE = 120;

  return lanes.map((lane) => {
    const ratio = (lane.vehicleCount || 0) / totalVehicles;
    const greenTime = Math.round(
      Math.min(MAX_GREEN, Math.max(MIN_GREEN, ratio * CYCLE * 1.5))
    );
    return {
      laneId: lane.laneId,
      greenTime,
      redTime: CYCLE - greenTime,
      vehicleCount: lane.vehicleCount || 0,
    };
  });
}

module.exports = {
  VEHICLE_WEIGHTS,
  weightedVehicleCount,
  calculateCongestionScore,
  getCongestionLevel,
  optimizeSignalTiming,
};
