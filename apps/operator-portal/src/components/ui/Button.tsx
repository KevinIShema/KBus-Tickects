type ButtonVariant = "primary" | "secondary" | "danger" | "warning";

export function Button({
  children,
  onClick,
  disabled,
  type = "button",
  variant = "primary",
  fullWidth = false
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  variant?: ButtonVariant;
  fullWidth?: boolean;
}) {
  const variantClass =
    variant === "danger"
      ? "bg-red-700 hover:bg-red-600"
      : variant === "warning"
        ? "bg-amber-700 hover:bg-amber-600"
        : variant === "secondary"
          ? "bg-slate-800 hover:bg-slate-700"
          : "bg-blue-600 hover:bg-blue-500";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${fullWidth ? "w-full" : ""} rounded-2xl px-5 py-3 font-bold text-white transition ${variantClass} disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {children}
    </button>
  );
}