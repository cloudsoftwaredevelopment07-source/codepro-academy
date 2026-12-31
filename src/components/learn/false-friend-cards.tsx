import type { Lesson } from "@/content/schema";

export function FalseFriendCards({ items }: { items: Lesson["falseFriends"] }) {
  if (items.length === 0) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">Tarjetas de falsos amigos</h2>
      {items.map((item) => (
        <article key={item.title} className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <h3 className="font-semibold">{item.title}</h3>
          <p className="mt-2 text-sm text-slate-700">{item.note}</p>
          <div className="mt-3 grid gap-2 md:grid-cols-3">
            <pre className="overflow-x-auto rounded-xl bg-white p-3 text-xs">{item.python}</pre>
            <pre className="overflow-x-auto rounded-xl bg-white p-3 text-xs">{item.java}</pre>
            <pre className="overflow-x-auto rounded-xl bg-white p-3 text-xs">{item.csharp}</pre>
          </div>
        </article>
      ))}
    </section>
  );
}
