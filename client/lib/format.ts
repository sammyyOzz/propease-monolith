export const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

export const formatNaira = (naira: number) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    // ₦1,500,000 rather than ₦1,500,000.00; kobo still shows when present
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(naira);

/** Payment amounts from the API are in kobo. */
export const formatKobo = (kobo: number) => formatNaira(kobo / 100);

export const formatDateTime = (dateString: string) =>
  new Date(dateString).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

/** Short money for stat tiles, e.g. ₦1.2M (amount in kobo). */
export const formatKoboCompact = (kobo: number) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(kobo / 100);

/** "high-rise-building" → "high rise building"; a missing value shows as "—". */
export const formatLabel = (value?: string) => (value ? value.replace(/-/g, ' ') : '—');

/** Joins the parts that exist, e.g. "Ikeja, Lagos"; "—" if none do. */
export const formatLocation = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(', ') || '—';
