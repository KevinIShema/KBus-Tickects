import React from "react";
export function EmptyText({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl bg-slate-950 p-4 text-slate-500">
      {children}
    </p>
  );
}

