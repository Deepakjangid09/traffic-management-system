const express = require('express');
const router = express.Router();

module.exports = (io) => {
  const traffic = require('../controllers/trafficController');

  router.get('/live', traffic.getLiveTraffic);
  router.get('/stats', traffic.getTrafficStats);
  router.post('/ingest', (req, res) => traffic.ingestTrafficData(req, res, io));

  return router;
};
