/** One ratio against its whole, e.g. occupied units out of all units. */
export default function Meter({ label, value, max }: { label: string; value: number; max: number }) {
  const percent = max > 0 ? Math.round((value / max) * 100) : 0;

  return (
    <div className="bg-black border border-white/10 rounded-lg p-4">
      <p className="text-sm text-gray-400">{label}</p>
      <p className="text-2xl font-semibold text-white mt-1">
        {value} <span className="text-base text-gray-400">of {max}</span>
      </p>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        className="h-2 mt-3 rounded-full bg-yellow-400/20 overflow-hidden"
      >
        <div className="h-full rounded-full bg-yellow-400" style={{ width: `${percent}%` }} />
      </div>
      <p className="text-xs text-gray-500 mt-1">{percent}%</p>
    </div>
  );
}
