// src/components/wsa/Logo.tsx
import { Link } from "@tanstack/react-router";

interface LogoProps {
  light?: boolean;
  src?: string | null;
}

export function Logo({ light, src }: LogoProps) {
  // توحيد شكل اللينك والمسافات
  const linkClasses = "flex items-center gap-2.5 shrink-0";

  // توحيد شكل النص
  const textClasses = `text-xl font-bold tracking-tight ${light ? "text-white" : "text-gray-900"}`;

  if (src) {
    return (
      <Link to="/dashboard" className={linkClasses}>
        <img
          src={src}
          alt="Company Logo"
          // 🔥 تم تصغير الحجم بشكل كبير ليكون متناسقاً (h-10 = 40px)
          // وإضافة rounded إذا أردت حواف دائرية
          className="h-30 w-auto object-contain"
        />
        <span className={textClasses}>WSA Pay</span>
      </Link>
    );
  }

  return (
    <Link to="/dashboard" className={linkClasses}>
      <img
        src="/WSAPAYLogo-03.png"
        alt="WSA Pay Logo"
        // 🔥 نفس التعديل هنا (h-10 أو h-12)
        className="h-20 w-auto object-cover"
      />
      <span className={textClasses}>WSA Pay</span>
    </Link>
  );
}
