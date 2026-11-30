import Link from "next/link";

type BrandProps = {
  compact?: boolean;
};

export function Brand({ compact = false }: BrandProps) {
  return (
    <Link aria-label="Agendly — início" className="brand" href="/">
      <span aria-hidden="true" className="brand-mark">
        a.
      </span>
      {!compact && (
        <span className="brand-name">
          agendly<span>.</span>
        </span>
      )}
    </Link>
  );
}
