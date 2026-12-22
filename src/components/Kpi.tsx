export function Kpi({
  icon,
  tone,
  label,
  value,
  sub,
  trend,
}: {
  icon: React.ReactNode;
  tone: string;
  label: string;
  value: string;
  sub?: string;
  trend?: { v: string; good: boolean };
}) {
  return (
    <div className="kpi card">
      <span className={`kpi-i t-${tone}`} aria-hidden>
        {icon}
      </span>
      <span className="kpi-l">{label}</span>
      <b className="kpi-v">{value}</b>
      <span className="kpi-s">
        {trend && <em className={trend.good ? 'up' : 'down'}>{trend.v}</em>}
        {sub}
      </span>
    </div>
  );
}
