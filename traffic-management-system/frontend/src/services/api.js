import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const AI_URL = import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8000';

const api = axios.create({ baseURL: `${API_URL}/api` });

export const getLiveTraffic = (intersectionId) =>
  api.get('/traffic/live', { params: { intersectionId } });

export const getTrafficStats = (intersectionId, hours = 24) =>
  api.get('/traffic/stats', { params: { intersectionId, hours } });

export const getSignalStatus = (intersectionId) =>
  api.get('/signals/status', { params: { intersectionId } });

export const updateSignals = (data) => api.post('/signals/update', data);

export const getAlerts = (params) => api.get('/alerts', { params });

export const acknowledgeAlert = (id) => api.patch(`/alerts/${id}/acknowledge`);

export const triggerEmergency = (data) => api.post('/emergency', data);

export const getLatestDetection = () =>
  axios.get(`${AI_URL}/detection/latest`);

export const predictTraffic = (historicalCounts, hoursAhead = 6) =>
  axios.post(`${AI_URL}/predict`, { historicalCounts, hoursAhead });

export default api;
