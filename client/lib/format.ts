export const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

export const formatNaira = (naira: number) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(naira);

/** Payment amounts from the API are in kobo. */
export const formatKobo = (kobo: number) => formatNaira(kobo / 100);
