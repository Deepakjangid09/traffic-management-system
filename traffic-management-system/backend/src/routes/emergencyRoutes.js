const express = require('express');
const router = express.Router();

module.exports = (io) => {
  const signals = require('../controllers/signalController');
  router.post('/', (req, res) => signals.triggerEmergency(req, res, io));
  return router;
};
