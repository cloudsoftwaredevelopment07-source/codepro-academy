"use client";

import { useMemo, useState } from "react";
import type { GlossaryTerm } from "@/content/schema";
import { Input } from "@/components/ui/input";

export function GlossarySearch({ terms }: { terms: GlossaryTerm[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const categories = useMemo(
    () => Array.from(new Set(terms.map((term) => term.category))),
    [terms],
  );

  const filtered = terms.filter((term) => {
    const haystack = `${term.term} ${term.simpleDefinition} ${term.everydayAnalogy}`.toLocaleLowerCase("es");
    const matchesQuery = haystack.includes(query.trim().toLocaleLowerCase("es"));
    const matchesCategory = category.length === 0 || term.category === category;
    return matchesQuery && matchesCategory;
  });

  return (
    <div className="mt-6">
      <div className="grid gap-3 md:grid-cols-[1fr_220px]">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar variable, pila, función…"
          aria-label="Buscar en el glosario"
        />
        <select
          className="min-h-11 rounded-xl border border-slate-300 bg-white px-3"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filtrar por categoría"
        >
          <option value="">Todas las categorías</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <ul className="mt-6 grid gap-4">
        {filtered.map((term) => (
          <li key={term.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-xl font-semibold">{term.term}</h2>
            <p className="mt-2 text-slate-700">{term.simpleDefinition}</p>
            <p className="mt-2 text-sm text-slate-600">{term.everydayAnalogy}</p>
            <p className="mt-2 text-sm text-slate-600">{term.analogyLimit}</p>
            <p className="mt-2 text-sm">{term.formalDefinition}</p>
            <p className="mt-2 text-sm text-rose-800">Error común: {term.commonError}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
