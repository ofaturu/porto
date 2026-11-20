import { ReactNode } from 'react';
import './Badge.css';

interface BadgeProps {
  children: ReactNode;
  variant?: 'subtle' | 'outline' | 'accent';
  className?: string;
}

export default function Badge({
  children,
  variant = 'subtle',
  className = '',
}: BadgeProps) {
  return (
    <span className={`editorial-badge editorial-badge--${variant} ${className}`}>
      {children}
    </span>
  );
}
