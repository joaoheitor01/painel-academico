import { AlertTriangle, ArrowRight, Calendar, RefreshCw } from "lucide-react";
import { CURRICULUM_PERIODS, calcAbsence, fmtTime } from "../curriculumData";

const RING = 2 * Math.PI * 52;

export default function TabGeral({ subjects, stats, schedule, attendanceMeta, displayName, onGo, onOpenSuap }) {
  const current = subjects.filter((s) => s.status === "current");
  const dow = new Date().getDay();
  // Hoje, se houver aula; senão o próximo dia letivo com aula.
  const names = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  let agenda = null, offset = 0;
  for (; offset < 7 && !agenda; offset++) {
    const d = schedule.find((x) => x.day === names[(dow + offset) % 7]);
    if (d?.blocks.length) agenda = d;
  }
  const totals = [
    ["Concluídas", stats.done, "text-emerald-600 dark:text-emerald-300"],
    ["Cursando", stats.current, "text-brand"],
    ["Restantes", stats.total - stats.done - stats.current, "text-ink"],
  ];
  const card = "bg-card rounded-2xl shadow-card border border-line p-5";

  return (
    <div className="px-4 pt-5 pb-2 grid gap-4 lg:grid-cols-5">
      <header className="lg:col-span-5">
        <h1 className="text-2xl font-bold text-ink">Olá, {displayName}</h1>
        <p className="text-sm text-muted">Engenharia de Computação · IFMT</p>
      </header>

      <section className={`${card} lg:col-span-3 flex items-center gap-5`}>
        <svg viewBox="0 0 120 120" className="w-32 h-32 shrink-0" role="img" aria-label={`${stats.pct}% do curso concluído`}>
          <circle cx="60" cy="60" r="52" fill="none" strokeWidth="11" className="stroke-soft" />
          <circle cx="60" cy="60" r="52" fill="none" strokeWidth="11" strokeLinecap="round" className="stroke-brand"
            strokeDasharray={RING} strokeDashoffset={RING * (1 - stats.pct / 100)} transform="rotate(-90 60 60)" />
          <text x="60" y="68" textAnchor="middle" className="fill-ink text-2xl font-bold">{stats.pct}%</text>
        </svg>
        <dl className="flex-1 space-y-2">
          {totals.map(([label, v, color]) => (
            <div key={label} className="flex items-baseline justify-between gap-3">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className={`text-2xl font-bold ${color}`}>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`${card} lg:col-span-2`}>
        <h2 className="font-bold text-ink flex items-center gap-2 mb-3">
          <Calendar size={16} className="text-brand" />
          {!agenda ? "Próximas aulas" : offset === 1 ? "Aulas de hoje" : `Próximas aulas · ${agenda.day}`}
        </h2>
        {agenda ? (
          <ul className="space-y-2">
            {agenda.blocks.map((b) => (
              <li key={`${b.id}-${b.start}`} className="border-l-4 border-brand pl-3">
                <p className="text-sm font-semibold text-ink">{b.name}</p>
                <p className="text-xs text-muted">{fmtTime(b.start)} – {fmtTime(b.end)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <button onClick={onOpenSuap} className="text-sm font-semibold text-brand flex items-center gap-2">
            <RefreshCw size={14} /> Sincronizar o SUAP
          </button>
        )}
      </section>

      <section className={`${card} lg:col-span-3`}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-ink">Frequência</h2>
          <button onClick={() => onGo("notas")} className="text-xs font-semibold text-brand flex items-center gap-1">
            Ver notas <ArrowRight size={12} />
          </button>
        </div>
        {current.length === 0 && <p className="text-sm text-muted">Nenhuma disciplina em curso.</p>}
        <ul className="space-y-3">
          {current.map((s) => {
            const meta = attendanceMeta[s.id];
            const a = meta && calcAbsence(meta, s.faltas);
            const color = a?.state === "danger" ? "bg-red-500" : a?.state === "warning" ? "bg-amber-500" : "bg-brand";
            return (
              <li key={s.id}>
                <div className="flex justify-between gap-3 text-sm mb-1">
                  <span className="text-ink flex items-center gap-1.5 min-w-0">
                    {a?.state === "danger" && <AlertTriangle size={14} className="text-red-500 shrink-0" aria-label="Limite atingido" />}
                    <span className="truncate">{s.name}</span>
                  </span>
                  <span className="text-muted shrink-0">{a ? `${s.faltas}/${a.limite}` : "sem dados"}</span>
                </div>
                <div className="h-1.5 rounded-full bg-soft overflow-hidden">
                  <div className={`h-full ${color}`} style={{ width: `${a?.pct || 0}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={`${card} lg:col-span-2`}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-ink">Por período</h2>
          <button onClick={() => onGo("grade")} className="text-xs font-semibold text-brand flex items-center gap-1">
            Ver grade <ArrowRight size={12} />
          </button>
        </div>
        <ul className="space-y-1.5">
          {CURRICULUM_PERIODS.map((p) => {
            const items = subjects.filter((s) => s.sem === p.id);
            if (!items.length) return null;
            const done = items.filter((s) => s.status === "done").length;
            return (
              <li key={p.id} className="flex items-center gap-2 text-xs text-muted">
                <span className="w-6">{p.id}º</span>
                <div className="flex-1 h-2 rounded-full bg-soft overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${(done / items.length) * 100}%` }} />
                </div>
                <span className="w-8 text-right">{done}/{items.length}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
