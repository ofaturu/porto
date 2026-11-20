import './StatusIndicator.css';

interface StatusIndicatorProps {
  label?: string;
  available?: boolean;
  className?: string;
}

export default function StatusIndicator({
  label = 'Available for projects',
  available = true,
  className = '',
}: StatusIndicatorProps) {
  return (
    <div className={`status-indicator ${className}`}>
      <span className={`status-dot ${available ? 'status-dot--active' : 'status-dot--busy'}`}>
        <span className="status-ping" />
      </span>
      <span className="status-label">{label}</span>
    </div>
  );
}
