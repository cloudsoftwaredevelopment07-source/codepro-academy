"use client";

import { useState } from "react";

export function CodeTabs({
  python,
  java,
  csharp,
}: {
  python?: string;
  java?: string;
  csharp?: string;
}) {
  const tabs = [
    { id: "python", label: "Python 3.14", code: python },
    { id: "java", label: "Java 25", code: java },
    { id: "csharp", label: "C# 14", code: csharp },
  ].filter((tab) => Boolean(tab.code));
  const [active, setActive] = useState(tabs[0]?.id ?? "python");
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 p-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`min-h-11 rounded-xl px-3 text-sm font-medium ${
              active === tab.id ? "bg-teal-700 text-white" : "bg-slate-100"
            }`}
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <pre className="overflow-x-auto p-4 text-sm">{current?.code}</pre>
    </div>
  );
}
