export function Panel({
  title,
  description,
  children
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl">
      <h2 className="text-2xl font-black">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-zinc-400">{description}</p>
      )}
      <div className="mt-5">{children}</div>
    </div>
  );
}
