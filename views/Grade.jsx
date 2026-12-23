import { useState } from "react";
import { CURRICULUM_PERIODS, STATUS, getCascadeCount } from "../curriculumData";

const TONE = {
  done: "bg-emerald-500/15 border-emerald-500/40",
  current: "bg-brand/15 border-brand",
  next: "bg-amber-500/15 border-amber-500/40",
  future: "bg-card border-line",
};

// Mapa da grade: toque numa disciplina para ver do que depende e o que libera.
export default function TabGrade({ subjects }) {
  const [sel, setSel] = useState(null);
  const [query, setQuery] = useState("");
  const norm = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const q = norm(query.trim());
  const hit = (s) => norm(`${s.name} ${s.id}`).includes(q);
  const chosen = subjects.find((s) => s.id === sel);
  const needs = new Set(chosen?.prereqs);
  const unlocks = new Set(subjects.filter((s) => s.prereqs.includes(sel)).map((s) => s.id));
  const names = (ids) => subjects.filter((s) => ids.has(s.id)).map((s) => s.name).join(", ") || "nenhuma";

  return (
    <div className="px-4 pt-5 pb-2">
      <h1 className="text-2xl font-bold text-ink">Grade curricular</h1>
      <p className="text-sm text-muted">Toque numa disciplina para ver os pré-requisitos.</p>

      <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setSel(null); }}
        aria-label="Buscar disciplina" placeholder="Buscar disciplina ou código"
        className="mt-3 w-full max-w-md bg-card border border-line rounded-xl px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand" />
      {q && !subjects.some(hit) && <p className="text-sm text-muted mt-2">Nenhuma disciplina encontrada.</p>}

      <div className="flex flex-wrap gap-2 my-3">
        {Object.entries(STATUS).map(([k, v]) => (
          <span key={k} className={`text-xs text-ink px-2.5 py-1 rounded-full border ${TONE[k]}`}>{v.label}</span>
        ))}
      </div>

      <div className="sticky top-0 z-10 bg-canvas py-2" aria-live="polite">
        {chosen && (
          <div className="bg-card border border-line rounded-2xl p-4 shadow-card text-sm">
            <p className="font-bold text-ink">{chosen.name} <span className="text-muted font-normal">· {chosen.id}</span></p>
            <p className="text-muted mt-1"><b className="text-ink">Depende de:</b> {names(needs)}</p>
            <p className="text-muted"><b className="text-ink">Libera:</b> {names(unlocks)}</p>
            <p className="text-muted"><b className="text-ink">Impacto em cascata:</b> {getCascadeCount(chosen.id, subjects)} disciplina(s)</p>
          </div>
        )}
      </div>

      <div className="flex gap-3 overflow-x-auto pb-3">
        {CURRICULUM_PERIODS.filter((p) => subjects.some((s) => s.sem === p.id && hit(s))).map((p) => (
          <section key={p.id} className="w-40 shrink-0">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">{p.label}</h2>
            <div className="space-y-2">
              {subjects.filter((s) => s.sem === p.id && hit(s)).map((s) => {
                const related = s.id === sel || needs.has(s.id) || unlocks.has(s.id);
                return (
                  <button key={s.id} onClick={() => setSel(s.id === sel ? null : s.id)} aria-pressed={s.id === sel}
                    className={`w-full text-left rounded-xl border px-3 py-2 transition-opacity ${TONE[s.status]}
                      ${sel && !related ? "opacity-30" : ""} ${s.id === sel ? "ring-2 ring-brand" : ""}`}>
                    <span className="block text-[10px] text-muted">{s.id}{needs.has(s.id) ? " · requisito" : unlocks.has(s.id) ? " · libera" : ""}</span>
                    <span className="block text-xs font-semibold text-ink leading-snug">{s.name}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
