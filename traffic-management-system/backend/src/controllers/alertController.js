const Alert = require('../models/Alert');

async function getAlerts(req, res) {
  const { severity, acknowledged, limit = 50 } = req.query;
  const filter = {};
  if (severity) filter.severity = severity;
  if (acknowledged !== undefined) filter.acknowledged = acknowledged === 'true';

  const alerts = await Alert.find(filter)
    .sort({ createdAt: -1 })
    .limit(parseInt(limit, 10));
  res.json({ alerts, count: alerts.length });
}

async function acknowledgeAlert(req, res) {
  const alert = await Alert.findByIdAndUpdate(
    req.params.id,
    { acknowledged: true },
    { new: true }
  );
  if (!alert) return res.status(404).json({ error: 'Alert not found' });
  res.json(alert);
}

module.exports = { getAlerts, acknowledgeAlert };
