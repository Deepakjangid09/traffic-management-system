export default function StatCard({ title, value, subtitle, icon, accent = 'cyan' }) {
  const accents = {
    cyan: 'from-cyan-500/20 to-slate-800 border-cyan-500/30',
    green: 'from-green-500/20 to-slate-800 border-green-500/30',
    orange: 'from-orange-500/20 to-slate-800 border-orange-500/30',
    red: 'from-red-500/20 to-slate-800 border-red-500/30',
  };

  return (
    <div className={`rounded-xl border bg-gradient-to-br p-5 ${accents[accent]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {icon && <span className="text-2xl opacity-80">{icon}</span>}
      </div>
    </div>
  );
}
