import Link from "next/link";
import { CalendarDays } from "lucide-react";

type BrandProps = {
  compact?: boolean;
};

export function Brand({ compact = false }: BrandProps) {
  return (
    <Link aria-label="Agendly — início" className="brand" href="/">
      <span aria-hidden="true" className="brand-mark">
        <CalendarDays size={21} strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="brand-name">
          agendly<span>.</span>
        </span>
      )}
    </Link>
  );
}
