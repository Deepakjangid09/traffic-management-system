export default function AlertsPanel({ alerts, onAcknowledge }) {
  const severityStyle = {
    low: 'border-slate-600',
    medium: 'border-yellow-600/50',
    high: 'border-orange-600/50',
    critical: 'border-red-600 animate-pulse',
  };

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-4 max-h-80 overflow-y-auto">
      <h3 className="mb-3 font-semibold">Alerts</h3>
      {alerts?.length === 0 && (
        <p className="text-sm text-slate-500">No active alerts</p>
      )}
      <div className="space-y-2">
        {alerts?.map((alert) => (
          <div
            key={alert._id || alert.createdAt}
            className={`rounded-lg border-l-4 bg-slate-800/50 p-3 ${severityStyle[alert.severity] || severityStyle.medium}`}
          >
            <div className="flex justify-between">
              <span className="text-xs font-bold uppercase text-slate-400">
                {alert.alertType?.replace(/_/g, ' ')}
              </span>
              {!alert.acknowledged && onAcknowledge && (
                <button
                  type="button"
                  onClick={() => onAcknowledge(alert._id)}
                  className="text-xs text-cyan-400 hover:underline"
                >
                  Ack
                </button>
              )}
            </div>
            <p className="mt-1 text-sm">{alert.message}</p>
            <p className="mt-1 text-xs text-slate-500">
              {new Date(alert.createdAt).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
