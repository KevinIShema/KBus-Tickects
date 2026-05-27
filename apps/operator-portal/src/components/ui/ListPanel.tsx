import React from "react";
export function ListPanel({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-xl">
      <h2 className="text-2xl font-black">{title}</h2>
      <div className="mt-5 space-y-3">{children}</div>
    </div>
  );
}

