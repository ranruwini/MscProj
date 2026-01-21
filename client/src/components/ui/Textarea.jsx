import React from "react";

export default function Textarea({ label, error, className = "", ...props }) {
  return (
    <label className="block">
      {label && <span className="text-sm font-medium text-slate-700">{label}</span>}
      <textarea
        className={`mt-1 w-full min-h-[110px] rounded-xl border bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-slate-400/30 ${error ? "border-rose-300" : "border-slate-200"} ${className}`}
        {...props}
      />
      {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : null}
    </label>
  );
}
