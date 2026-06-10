import { useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function useSocket() {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [traffic, setTraffic] = useState(null);
  const [signals, setSignals] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [emergency, setEmergency] = useState(null);
  const [congestion, setCongestion] = useState(null);

  useEffect(() => {
    const s = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    setSocket(s);

    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));
    s.on('traffic:update', (data) => setTraffic(data));
    s.on('signal:update', (data) => setSignals(data));
    s.on('alert:new', (alert) => setAlerts((prev) => [alert, ...prev].slice(0, 20)));
    s.on('emergency:triggered', (data) => setEmergency(data));
    s.on('congestion:update', (data) => setCongestion(data));

    s.emit('join:dashboard');

    return () => s.disconnect();
  }, []);

  const joinIntersection = useCallback(
    (id) => {
      socket?.emit('join:intersection', id);
    },
    [socket]
  );

  return { connected, traffic, signals, alerts, emergency, congestion, joinIntersection };
}
