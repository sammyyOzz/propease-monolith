import Link from 'next/link';

/** A headline number: sentence-case label, compact value, optional hint. Links when `href` is set. */
export default function StatTile({
  label,
  value,
  hint,
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  href?: string;
}) {
  const body = (
    <>
      <p className="text-sm text-gray-400">{label}</p>
      <p className="text-2xl font-semibold text-white mt-1">{value}</p>
      {hint && <p className="text-xs text-gray-500 mt-1">{hint}</p>}
    </>
  );
  const className = 'block bg-black border border-white/10 rounded-lg p-4';

  return href ? (
    <Link href={href} className={`${className} hover:border-yellow-400 transition-colors`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
