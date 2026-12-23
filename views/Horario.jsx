import { useState, useMemo } from "react";
import {
  CheckCircle2, ChevronRight, ChevronLeft, GraduationCap, Calendar, Network, Minus, Plus, User, RefreshCw,
  Pencil, Moon, Sun, Info, Eye, EyeOff, Lock, Bell, BellOff,
} from "lucide-react";
import { fmtTime, DAY_START, DAY_END } from "../curriculumData";
import { MESES } from "./common";

// ─── FASE 3 · TAB HORÁRIO ────────────────────────────────────────────────────────
// Layout de colunas para blocos que se sobrepõem no tempo (side-by-side).
function layoutDay(blocks) {
  const items = blocks.map((b, i) => ({ ...b, key: `${b.id}-${i}` }))
    .sort((a, b) => a.start - b.start || a.end - b.end);
  const out = [];
  let cluster = [], clusterEnd = -1;
  const flush = () => {
    if (!cluster.length) return;
    const colEnds = [];
    cluster.forEach(b => {
      let c = colEnds.findIndex(end => end <= b.start);
      if (c === -1) { c = colEnds.length; colEnds.push(b.end); }
      else colEnds[c] = b.end;
      b._col = c;
    });
    cluster.forEach(b => { b._cols = colEnds.length; out.push(b); });
    cluster = []; clusterEnd = -1;
  };
  items.forEach(b => {
    if (cluster.length && b.start >= clusterEnd) flush();
    cluster.push(b);
    clusterEnd = Math.max(clusterEnd, b.end);
  });
  flush();
  return out;
}

export default function TabHorario({ schedule, colors, meta, onOpenSuap }) {
  const now = new Date();
  const dow = now.getDay(); // 0 dom .. 6 sáb
  const initialDay = dow >= 1 && dow <= 5 ? dow - 1 : 0;
  const [dayIdx, setDayIdx] = useState(initialDay);

  const monday = new Date(now); monday.setDate(now.getDate() - ((dow + 6) % 7));
  const friday = new Date(monday); friday.setDate(monday.getDate() + 4);
  const weekLabel = `Semana de ${monday.getDate()} a ${friday.getDate()} de ${MESES[friday.getMonth()]}`;

  // O horário vem do SUAP e pode ter menos dias que o índice guardado.
  const day = schedule[Math.min(dayIdx, schedule.length - 1)] || { blocks: [] };
  const laid = useMemo(() => layoutDay(day.blocks), [day]);
  const intervals = day.blocks.flatMap(b => (b.intervals || []).map(iv => ({ ...iv, key: `${b.id}-${iv.start}` })));

  // Janela do dia: só o intervalo com aula (evita horas vazias no fim do dia).
  const hasBlocks = day.blocks.length > 0;
  const winStart = hasBlocks ? Math.floor(Math.min(...day.blocks.map(b => b.start)) / 60) * 60 : DAY_START;
  const winEnd   = hasBlocks ? Math.ceil(Math.max(...day.blocks.map(b => b.end)) / 60) * 60 : DAY_END;
  const OFFSET = 14; // respiro no topo/base pra não cortar os rótulos de hora
  const hours = [];
  for (let m = winStart; m <= winEnd; m += 60) hours.push(m);
  const totalAulas = schedule.reduce((a, d) => a + d.blocks.reduce((x, b) => x + b.aulas, 0), 0);
  const px = (min) => (min - winStart) + OFFSET; // 1px por minuto = 60px por hora
  const gridHeight = (winEnd - winStart) + OFFSET * 2;

  // Estatísticas do rodapé: derivadas do horário real, não mais chumbadas.
  const faltando = meta?.naoEncontradas || [];
  // Nunca sincronizou: não existe horário chumbado para mostrar no lugar.
  const semHorario = schedule.every(d => d.blocks.length === 0);
  const carga = (d) => d.blocks.reduce((x, b) => x + b.aulas, 0);
  const comAula = schedule.filter(d => d.blocks.length > 0);
  const maisPesado = comAula.reduce((a, d) => (!a || carga(d) > carga(a) ? d : a), null);
  const maisLeve   = comAula.reduce((a, d) => (!a || carga(d) < carga(a) ? d : a), null);

  return (
    <div>
      <div className="bg-card px-4 pt-5 pb-3">
        <h1 className="text-[20px] font-bold text-brand">📅 Horário</h1>
        <p className="text-[13px] text-muted mt-0.5">Engenharia de Computação - IFMT</p>
        <p className="text-[13px] text-muted mt-0.5">{weekLabel}</p>
      </div>

      {/* Nunca sincronizou. Antes havia um horário chumbado no repo aqui — que
          era o de UMA pessoa, mostrado a todos os colegas, e desatualizava a
          cada nova versão da grade. Melhor não mostrar nada. */}
      {semHorario && (
        <div className="mx-4 mt-3 bg-card rounded-2xl px-4 py-10 text-center shadow-card">
          <div className="w-12 h-12 rounded-full bg-brand/10 flex items-center justify-center mx-auto mb-3">
            <Calendar size={22} className="text-brand" />
          </div>
          <p className="text-sm text-muted mb-4">
            Sincronize com o SUAP para carregar o seu horário<br />da grade oficial do campus.
          </p>
          <button onClick={onOpenSuap}
            className="inline-flex items-center gap-2 bg-brand text-white text-sm font-semibold px-5 py-2.5 rounded-xl">
            <RefreshCw size={15} /> Sincronizar SUAP
          </button>
        </div>
      )}

      {/* Disciplina que a grade oficial ainda não publicou. Aparece na tela de
          propósito: sumir em silêncio foi exatamente o bug de 2026/1. */}
      {!semHorario && faltando.length > 0 && (
        <div className="mx-4 mt-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl px-4 py-3 flex gap-3 items-start">
          <span className="text-lg leading-none">⚠</span>
          <div>
            <p className="text-sm font-bold text-amber-700 dark:text-amber-300">
              {faltando.length === 1 ? "1 disciplina sem horário" : `${faltando.length} disciplinas sem horário`}
            </p>
            {/* O motivo vem do Worker e é mostrado por disciplina: dizer sempre
                "o IFMT não publicou" era mentira nos casos em que a aula está
                publicada e quem falhou foi o casamento. */}
            <ul className="text-xs text-muted mt-1 space-y-0.5">
              {faltando.map(f => (
                <li key={f.encId}>
                  <span className="font-medium text-ink">{f.nome}</span>
                  {f.motivo ? ` — ${f.motivo}` : ""}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* DAY SELECTOR */}
      {!semHorario && (
      <div className="px-4 pb-3 bg-card border-b border-line">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {schedule.map((d, i) => (
            <button key={d.dayShort} onClick={() => setDayIdx(i)}
              className={`shrink-0 px-4 py-2 rounded-xl font-bold text-sm transition-colors ${
                i === dayIdx ? "bg-brand text-white" : "bg-soft text-muted"}`}>
              {d.dayShort}
            </button>
          ))}
        </div>
      </div>
      )}

      {/* CALENDAR */}
      {semHorario ? null : day.blocks.length === 0 ? (
        <div className="mx-4 mt-3 bg-card rounded-2xl py-16 text-center text-muted shadow-card">
          Sem aulas neste dia 📚
        </div>
      ) : (
        <div className="mx-4 mt-3 bg-card rounded-2xl overflow-hidden shadow-card">
          <div className="relative flex" style={{ height: `${gridHeight}px` }}>
            {/* time labels */}
            <div className="w-14 shrink-0 relative">
              {hours.map(m => (
                <span key={m} className="absolute right-2 -translate-y-1/2 text-[11px] text-muted"
                  style={{ top: `${px(m)}px` }}>{fmtTime(m)}</span>
              ))}
            </div>
            {/* content */}
            <div className="flex-1 relative border-l border-line">
              {hours.map(m => (
                <div key={m} className="absolute left-0 right-0 border-t border-line" style={{ top: `${px(m)}px` }} />
              ))}
              {/* intervalos */}
              {intervals.map(iv => (
                <div key={iv.key} className="absolute left-0 right-2 flex items-center"
                  style={{ top: `${px(iv.start)}px`, height: `${px(iv.end) - px(iv.start)}px` }}>
                  <div className="w-full border-t border-dashed border-line relative">
                    <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2 text-[9px] font-semibold tracking-wider text-muted">INTERVALO</span>
                  </div>
                </div>
              ))}
              {/* blocos */}
              {laid.map(b => {
                const c = colors[b.id] || {};
                const width = 100 / b._cols;
                return (
                  <div key={b.key}
                    className={`absolute rounded-xl px-3 py-2 overflow-hidden ${c.bg || "bg-soft"} ${c.text || "text-ink"}`}
                    style={{
                      top: `${px(b.start) + 2}px`,
                      height: `${px(b.end) - px(b.start) - 4}px`,
                      left: `calc(${b._col * width}% + 4px)`,
                      width: `calc(${width}% - 8px)`,
                    }}>
                    <p className="text-[14px] font-bold leading-tight truncate">{b.name}</p>
                    <p className="text-[11px] opacity-70">{fmtTime(b.start)} – {fmtTime(b.end)}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* FOOTER STATS */}
      <div className={`mx-4 mt-3 mb-2 flex flex-wrap gap-2 ${semHorario ? "hidden" : ""}`}>
        {[
          `📅 ${comAula.length} dia${comAula.length === 1 ? "" : "s"} com aula`,
          `📚 ${totalAulas} aulas/semana`,
          ...(maisPesado ? [`🔴 ${maisPesado.dayShort} — mais pesado`] : []),
          ...(maisLeve && maisLeve !== maisPesado ? [`🟢 ${maisLeve.dayShort} — mais leve`] : []),
        ].map(txt => (
          <span key={txt} className="bg-card rounded-full px-3 py-1.5 text-xs font-medium text-ink shadow-card">{txt}</span>
        ))}
      </div>
    </div>
  );
}

