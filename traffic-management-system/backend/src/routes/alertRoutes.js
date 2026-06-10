const express = require('express');
const router = express.Router();
const alerts = require('../controllers/alertController');
const { createAlert } = require('../services/alertService');

module.exports = (io) => {
  router.get('/', alerts.getAlerts);
  router.patch('/:id/acknowledge', alerts.acknowledgeAlert);
  router.post('/ingest', async (req, res) => {
    const alert = await createAlert(req.body, io);
    res.status(201).json(alert);
  });
  return router;
};
