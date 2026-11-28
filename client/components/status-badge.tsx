const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-yellow-400/20 text-yellow-400',
  approved: 'bg-green-500/20 text-green-400',
  rejected: 'bg-red-500/20 text-red-400',
  withdrawn: 'bg-white/10 text-gray-400',
  paid: 'bg-green-500/20 text-green-400',
  unpaid: 'bg-red-500/20 text-red-400',
  'partially paid': 'bg-yellow-400/20 text-yellow-400',
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block px-2 py-1 text-xs font-medium rounded capitalize ${
        STATUS_STYLES[status] ?? 'bg-white/10 text-gray-300'
      }`}
    >
      {status}
    </span>
  );
}
