import React from "react";

export default function Select({ label, error, className = "", children, ...props }) {
  return (
    <label className="block">
      {label && <span className="text-sm font-medium text-slate-700">{label}</span>}
      <select
        className={`mt-1 w-full h-11 rounded-xl border bg-white px-3 text-sm outline-none transition focus:ring-2 focus:ring-slate-400/30 ${error ? "border-rose-300" : "border-slate-200"} ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : null}
    </label>
  );
}
