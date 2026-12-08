import { Link } from 'react-router-dom';

export default function BrandLogo({ variant = 'dark', size = 'md', to = '/' }) {
  const sizes = {
    sm: 'h-8',
    md: 'h-10 sm:h-11',
    lg: 'h-14',
  };

  const src =
    variant === 'light'
      ? '/assets/branding/aura-fit-logo-light.webp'
      : '/assets/branding/aura-fit-logo-dark.webp';

  const content = (
    <img
      src={src}
      alt="AURA FIT Official Logo"
      className={`${sizes[size] || sizes.md} w-auto object-contain select-none`}
      draggable={false}
    />
  );

  if (!to) return content;

  return (
    <Link to={to} className="inline-flex items-center focus:outline-none" aria-label="AURA FIT Home">
      {content}
    </Link>
  );
}
