import { ReactNode, ButtonHTMLAttributes } from 'react';
import './Button.css';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  as?: 'button' | 'a';
  href?: string;
  target?: string;
  rel?: string;
  icon?: ReactNode;
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  as = 'button',
  href,
  target,
  rel,
  icon,
  className = '',
  ...props
}: ButtonProps) {
  const classNames = `editorial-btn editorial-btn--${variant} editorial-btn--${size} ${className}`.trim();

  if (as === 'a' && href) {
    return (
      <a href={href} target={target} rel={rel} className={classNames}>
        <span>{children}</span>
        {icon && <span className="btn-icon">{icon}</span>}
      </a>
    );
  }

  return (
    <button className={classNames} {...props}>
      <span>{children}</span>
      {icon && <span className="btn-icon">{icon}</span>}
    </button>
  );
}
