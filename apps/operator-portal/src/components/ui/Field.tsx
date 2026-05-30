export function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  error
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  error?: string; 
}) {
  return (
    <label className="mt-3 block">
      <span className="text-sm font-bold text-slate-300">{label}</span>

      <input
        value={value}
        type={type}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-blue-500"
      />

      {error && (
        <span className="mt-1 block text-xs text-red-500">
          {error}
        </span>
      )}
    </label>
  );
}
