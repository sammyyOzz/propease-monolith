/** A row of toggle buttons for picking one filter value. */
export default function FilterChips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {options.map((option) => (
        <button
          key={option.label}
          onClick={() => onChange(option.value)}
          className={`px-3 py-1 rounded text-sm transition-colors ${
            value === option.value ? 'bg-yellow-400 text-black font-medium' : 'bg-white/5 text-gray-400 hover:text-white'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
