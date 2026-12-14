import { ArrowRight } from './Icons';
export default function Button({
  children,
  href,
  onClick,
  variant = 'dark',
  arrow = false,
  type = 'button',
  className = '',
}) {
  const cls = `btn btn-${variant} ${className}`;
  return href ? (
    <a className={cls} href={href}>
      {children}
      {arrow && <ArrowRight size={16} />}
    </a>
  ) : (
    <button type={type} className={cls} onClick={onClick}>
      {children}
      {arrow && <ArrowRight size={16} />}
    </button>
  );
}
