import { Link } from 'react-router-dom';

export default function DashboardCard({ icon: Icon, label, value, sub, color = 'primary', trend, to }) {
  const colorMap = {
    primary: {
      bg: 'bg-primary-500/10',
      iconBg: 'bg-primary-500/20',
      icon: 'text-primary-400',
      border: 'hover:border-primary-500/20',
    },
    accent: {
      bg: 'bg-accent-500/10',
      iconBg: 'bg-accent-500/20',
      icon: 'text-accent-400',
      border: 'hover:border-accent-500/20',
    },
    success: {
      bg: 'bg-success-500/10',
      iconBg: 'bg-success-500/20',
      icon: 'text-success-500',
      border: 'hover:border-success-500/20',
    },
    warning: {
      bg: 'bg-warning-500/10',
      iconBg: 'bg-warning-500/20',
      icon: 'text-warning-500',
      border: 'hover:border-warning-500/20',
    },
    danger: {
      bg: 'bg-danger-500/10',
      iconBg: 'bg-danger-500/20',
      icon: 'text-danger-500',
      border: 'hover:border-danger-500/20',
    },
  };

  const c = colorMap[color] || colorMap.primary;

  const content = (
    <>
      <div className={`w-12 h-12 ${c.iconBg} rounded-xl flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-6 h-6 ${c.icon}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-dark-500 text-xs font-medium truncate">{label}</p>
        <p className="text-2xl font-bold text-dark-50 font-display mt-0.5">{value}</p>
        {(sub || trend) && (
          <div className="flex items-center gap-2 mt-1">
            {trend && (
              <span className={`text-xs font-medium ${trend > 0 ? 'text-success-500' : 'text-danger-500'}`}>
                {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
              </span>
            )}
            {sub && <p className="text-dark-600 text-xs truncate">{sub}</p>}
          </div>
        )}
      </div>
    </>
  );

  const className = `stat-card ${c.border} transition-all duration-300 ${to ? 'cursor-pointer' : ''}`;

  return to ? (
    <Link to={to} className={className}>{content}</Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
