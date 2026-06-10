export const congestionColor = (level) => {
  const map = {
    Low: 'bg-green-500/20 text-green-400 border-green-500/40',
    Medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
    High: 'bg-orange-500/20 text-orange-400 border-orange-500/40',
    Critical: 'bg-red-500/20 text-red-400 border-red-500/40',
  };
  return map[level] || map.Low;
};

export const signalColor = (status) => {
  if (status === 'green') return 'bg-green-500 shadow-green-500/50';
  if (status === 'yellow') return 'bg-yellow-500 shadow-yellow-500/50';
  return 'bg-red-500 shadow-red-500/50';
};
