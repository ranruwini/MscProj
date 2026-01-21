import React from "react";

export default function Stepper({ steps, current }) {
  return (
    <div className="flex items-center gap-3">
      {steps.map((s, idx) => {
        const n = idx + 1;
        const done = n < current;
        const active = n === current;
        return (
          <div key={s} className="flex items-center gap-3">
            <div className={`h-8 w-8 rounded-full grid place-items-center text-sm font-semibold ${done ? "bg-slate-900 text-white" : active ? "bg-white border border-slate-300 text-slate-900" : "bg-slate-100 text-slate-600"}`}>
              {n}
            </div>
            <div className={`text-sm ${active ? "font-semibold" : "text-slate-600"}`}>{s}</div>
            {idx !== steps.length - 1 && <div className="h-px w-8 bg-slate-200" />}
          </div>
        );
      })}
    </div>
  );
}
