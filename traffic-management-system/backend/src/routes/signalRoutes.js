const express = require('express');
const router = express.Router();

module.exports = (io) => {
  const signals = require('../controllers/signalController');

  router.get('/status', signals.getSignalStatus);
  router.post('/update', (req, res) => signals.updateSignals(req, res, io));

  return router;
};
