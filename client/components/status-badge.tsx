const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-yellow-400/20 text-yellow-400',
  approved: 'bg-green-500/20 text-green-400',
  rejected: 'bg-red-500/20 text-red-400',
  withdrawn: 'bg-white/10 text-gray-400',
  paid: 'bg-green-500/20 text-green-400',
  unpaid: 'bg-red-500/20 text-red-400',
  'partially paid': 'bg-yellow-400/20 text-yellow-400',
  open: 'bg-yellow-400/20 text-yellow-400',
  assigned: 'bg-blue-500/20 text-blue-400',
  'in progress': 'bg-blue-500/20 text-blue-400',
  completed: 'bg-green-500/20 text-green-400',
  cancelled: 'bg-white/10 text-gray-400',
  requested: 'bg-yellow-400/20 text-yellow-400',
  scheduled: 'bg-blue-500/20 text-blue-400',
  excellent: 'bg-green-500/20 text-green-400',
  good: 'bg-green-500/20 text-green-400',
  fair: 'bg-yellow-400/20 text-yellow-400',
  poor: 'bg-red-500/20 text-red-400',
  'paid out': 'bg-green-500/20 text-green-400',
  passed: 'bg-green-500/20 text-green-400',
  failed: 'bg-red-500/20 text-red-400',
  verified: 'bg-green-500/20 text-green-400',
  mismatch: 'bg-red-500/20 text-red-400',
  'not found': 'bg-red-500/20 text-red-400',
  'not applicable': 'bg-white/10 text-gray-400',
  admin: 'bg-blue-500/20 text-blue-400',
  user: 'bg-white/10 text-gray-300',
  active: 'bg-green-500/20 text-green-400',
  inactive: 'bg-white/10 text-gray-400',
};

export default function StatusBadge({ status: rawStatus }: { status: string }) {
  const status = rawStatus.replace(/_/g, ' ');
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
