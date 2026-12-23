import { useState } from "react";
import {
  CheckCircle2, ChevronRight, ChevronLeft, GraduationCap, Calendar, Network, Minus, Plus, User, RefreshCw,
  Pencil, Moon, Sun, Info, Eye, EyeOff, Lock, Bell, BellOff,
} from "lucide-react";
import { calcAbsence } from "../curriculumData";
import { CourseHeader, absState } from "./common";

// ─── FASE 4 · TAB NOTAS ──────────────────────────────────────────────────────────
function AbsenceCardMobile({ subject, meta, faltas, onSetFaltas }) {
  const { limite, restam, pct, state, rf: reprovado } = calcAbsence(meta, faltas);
  const rf = state === "danger";
  const warn = state === "warning" || pct > 75;

  const topBorder = rf ? "bg-red-500" : warn ? "bg-amber-400" : "bg-line";
  const fill = rf ? "bg-red-500" : warn ? "bg-amber-400" : "bg-brand";
  const status = rf
    ? { cls: "bg-red-500/10 text-red-700 dark:text-red-300", label: reprovado ? "● RF" : "● No limite" }
    : warn
    ? { cls: "bg-amber-500/10 text-amber-700 dark:text-amber-300", label: "⚠ Alerta" }
    : { cls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", label: "✓ Seguro" };

  return (
    <div className="bg-card rounded-2xl overflow-hidden shadow-card">
      <div className={`h-1 w-full ${topBorder}`} />
      <div className="px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="bg-soft text-muted rounded-lg px-2 py-0.5 text-xs shrink-0">{subject.id}</span>
          <h4 className="text-[16px] font-bold text-ink leading-tight flex-1">{subject.name}</h4>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${status.cls}`}>{status.label}</span>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <button aria-label={`Remover falta em ${subject.name}`} onClick={() => onSetFaltas(Math.max(0, faltas - 1))}
            className="w-10 h-10 rounded-full bg-soft hover:bg-line flex items-center justify-center text-ink transition-colors">
            <Minus size={16} />
          </button>
          <span className={`text-[32px] font-bold leading-none ${rf ? "text-red-500" : "text-ink"}`}>{faltas}</span>
          <button aria-label={`Adicionar falta em ${subject.name}`} onClick={() => onSetFaltas(Math.min(meta.cargaHoraria, faltas + 1))}
            className="w-10 h-10 rounded-full bg-soft hover:bg-line flex items-center justify-center text-ink transition-colors">
            <Plus size={16} />
          </button>
          <span className="text-[13px] text-muted">/ {limite} max</span>
        </div>

        <div className="mt-2 h-1.5 rounded-full bg-soft overflow-hidden">
          <div className={`h-full rounded-full ${fill} transition-all duration-500`} style={{ width: `${pct}%` }} />
        </div>

        <p className="mt-2 text-xs text-muted">
          {meta.aulasPorDia} aulas/dia · {Math.max(0, restam)} faltas restantes
        </p>
      </div>
    </div>
  );
}

function notaBadge(media) {
  const m = parseFloat(media);
  if (media === "-" || Number.isNaN(m)) return { cls: "bg-soft text-muted", label: "Aguardando" };
  if (m >= 6.0) return { cls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", label: "✓ Aprovado" };
  if (m >= 4.0) return { cls: "bg-amber-500/10 text-amber-700 dark:text-amber-300", label: "⚡ Prova Final" };
  return { cls: "bg-red-500/10 text-red-700 dark:text-red-300", label: "✗ Reprovado" };
}

function NotaCardMobile({ subject, meta, nota, faltas }) {
  const n = nota || { p1: "-", media: "-", af: "-", mfd: "-" };
  const badge = notaBadge(n.media);
  const mediaNum = parseFloat(n.media);
  const st = absState(meta, faltas);
  const topBorder = st?.state === "danger" ? "bg-red-500"
    : (!Number.isNaN(mediaNum) && mediaNum >= 4 && mediaNum < 6) ? "bg-amber-400"
    : "bg-line";
  const valClass = (v) => `text-[22px] leading-none font-bold ${v === "-" ? "text-muted/50" : "text-ink"}`;

  return (
    <div className="bg-card rounded-2xl overflow-hidden shadow-card">
      <div className={`h-1 w-full ${topBorder}`} />
      <div className="px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="bg-soft text-muted rounded-lg px-2 py-0.5 text-xs shrink-0">{subject.id}</span>
          <h4 className="text-[16px] font-bold text-ink leading-tight flex-1">{subject.name}</h4>
        </div>
        <div className="grid grid-cols-4 gap-2 mt-3 text-center">
          {[["P1", n.p1], ["Média", n.media], ["AF", n.af], ["MFD", n.mfd]].map(([label, v]) => (
            <div key={label}>
              <p className={valClass(v)}>{v}</p>
              <p className="text-[10px] uppercase text-muted mt-1">{label}</p>
            </div>
          ))}
        </div>
        <span className={`inline-block mt-3 text-xs font-medium px-2.5 py-1 rounded-full ${badge.cls}`}>{badge.label}</span>
      </div>
    </div>
  );
}

export default function TabNotas({ subjects, faltas, setFaltas, notas, onOpenSuap, attendanceMeta }) {
  const [view, setView] = useState("freq");
  const currentSubs = subjects.filter(s => s.status === "current" && attendanceMeta[s.id]);
  const rfSubs = currentSubs.filter(s => absState(attendanceMeta[s.id], faltas[s.id] || 0)?.state === "danger");
  const temNotas = Object.keys(notas || {}).length > 0;
  const notaSubs = subjects.filter(s => s.status === "current");

  return (
    <div>
      <CourseHeader />

      {/* SEGMENTED */}
      <div className="mx-4 mt-2 bg-soft rounded-2xl p-1 flex">
        {[["freq", "Frequência"], ["notas", "Notas"]].map(([k, label]) => (
          <button key={k} onClick={() => setView(k)}
            className={`flex-1 py-2 text-sm font-medium rounded-xl transition-colors ${
              view === k ? "bg-card text-ink shadow-card" : "text-muted"}`}>
            {label}
          </button>
        ))}
      </div>

      {view === "freq" ? (
        <>
          {rfSubs.length > 0 && (
            <div className="mx-4 mt-3 bg-orange-500/10 border border-orange-500/30 rounded-2xl px-4 py-3 flex gap-3 items-start">
              <span className="text-lg leading-none">⚠</span>
              <div>
                <p className="text-sm font-bold text-orange-700 dark:text-orange-300">Atenção Crítica</p>
                <p className="text-xs text-muted mt-0.5">
                  {rfSubs.length} disciplina{rfSubs.length > 1 ? "s" : ""} no limite de faltas ou acima dele.
                </p>
              </div>
            </div>
          )}

          {currentSubs.length === 0 ? (
            <div className="mx-4 mt-3 bg-card rounded-2xl px-4 py-8 text-center text-sm text-muted shadow-card">
              Nenhuma disciplina em curso com controle de frequência.
            </div>
          ) : (
            <>
              <div className="mx-4 mt-3 grid grid-cols-1 lg:grid-cols-2 gap-3">
                {currentSubs.map(s => (
                  <AbsenceCardMobile key={s.id} subject={s} meta={attendanceMeta[s.id]}
                    faltas={faltas[s.id] || 0}
                    onSetFaltas={(v) => setFaltas(prev => ({ ...prev, [s.id]: v }))} />
                ))}
              </div>

              {/* RESUMO */}
              <div className="mx-4 mt-4 mb-2 bg-card rounded-2xl px-4 py-4 shadow-card">
                <p className="text-[15px] font-bold text-ink mb-3">Resumo Semestral</p>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-muted text-xs">
                      <th className="pb-2 font-medium">Disciplina</th>
                      <th className="pb-2 font-medium text-center">Faltas/Lim.</th>
                      <th className="pb-2 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentSubs.map((s, i) => {
                      const meta = attendanceMeta[s.id];
                      const f = faltas[s.id] || 0;
                      const { limite, state, rf: reprovado } = calcAbsence(meta, f);
                      const rf = state === "danger";
                      return (
                        <tr key={s.id} className={i % 2 === 1 ? "bg-soft" : ""}>
                          <td className="py-2 pl-1 text-ink">{meta.shortName}</td>
                          <td className="py-2 text-center text-muted">{f}/{limite}</td>
                          <td className={`py-2 pr-1 text-right font-bold ${rf ? "text-red-500" : "text-emerald-500"}`}>
                            {reprovado ? "RF" : rf ? "No limite" : "OK"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      ) : (
        !temNotas ? (
          <div className="mx-4 mt-6 bg-card rounded-2xl px-4 py-10 text-center shadow-card">
            <div className="w-12 h-12 rounded-full bg-brand/10 flex items-center justify-center mx-auto mb-3">
              <RefreshCw size={22} className="text-brand" />
            </div>
            <p className="text-sm text-muted mb-4">Sincronize com o SUAP para ver suas notas.</p>
            <button onClick={onOpenSuap}
              className="inline-flex items-center gap-2 bg-brand text-white text-sm font-semibold px-5 py-2.5 rounded-xl">
              <RefreshCw size={15} /> Sincronizar SUAP
            </button>
          </div>
        ) : notaSubs.length === 0 ? (
          <div className="mx-4 mt-3 bg-card rounded-2xl px-4 py-8 text-center text-sm text-muted shadow-card">
            Nenhuma disciplina em curso para exibir notas.
          </div>
        ) : (
          <div className="mx-4 mt-3 mb-2 grid grid-cols-1 lg:grid-cols-2 gap-3">
            {notaSubs.map(s => (
              <NotaCardMobile key={s.id} subject={s} meta={attendanceMeta[s.id]} nota={notas[s.id]} faltas={faltas[s.id] || 0} />
            ))}
          </div>
        )
      )}
    </div>
  );
}

