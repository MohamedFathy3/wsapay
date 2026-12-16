// src/components/wsa/Logo.tsx
import { Link } from "@tanstack/react-router";

interface LogoProps {
  /** true = نسخة فاتحة للخلفيات الغامقة */
  light?: boolean;
  /** لو اتبعت، بيتعرض بدل لوجو LNF Pay الافتراضي */
  src?: string | null;
  className?: string;
}

export const LOGO_DEFAULT = "/lnf-pay-logo.png";
export const LOGO_LIGHT = "/lnf-pay-logo-white.png";

export function Logo({ light, src, className = "h-8" }: LogoProps) {
  const logoSrc = src || (light ? LOGO_LIGHT : LOGO_DEFAULT);

  return (
    <Link to="/dashboard" className="flex shrink-0 items-center">
      <img src={logoSrc} alt="LNF Pay" className={`${className} w-auto object-contain`} />
    </Link>
  );
}
