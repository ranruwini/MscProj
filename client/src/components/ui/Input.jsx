import React from "react";

export default function Input({ label, hint, error, className = "", ...props }) {
  return (
    <label className="block">
      {label && <span className="text-sm font-medium text-slate-700">{label}</span>}
      <input
        className={`mt-1 w-full h-11 rounded-xl border bg-white px-3 text-sm outline-none transition focus:ring-2 focus:ring-slate-400/30 ${error ? "border-rose-300" : "border-slate-200"} ${className}`}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs text-rose-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      ) : null}
    </label>
  );
}
