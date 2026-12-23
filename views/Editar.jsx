import {
  CheckCircle2, ChevronRight, ChevronLeft, GraduationCap, Calendar, Network, Minus, Plus, User, RefreshCw,
  Pencil, Moon, Sun, Info, Eye, EyeOff, Lock, Bell, BellOff,
} from "lucide-react";
import { CURRICULUM_PERIODS, STATUS } from "../curriculumData";

// ─── SUB-TELA EDITAR PROGRESSO ────────────────────────────────────────────────────
export default function EditarScreen({ subjects, onCycleStatus, onBack }) {
  const groups = CURRICULUM_PERIODS.map(p => ({
    ...p, items: subjects.filter(s => s.sem === p.id),
  })).filter(p => p.items.length > 0);

  return (
    <div>
      <div className="bg-card px-4 pt-5 pb-3 border-b border-line flex items-center gap-2 relative">
        <button onClick={onBack} className="flex items-center gap-1 text-brand text-sm font-medium">
          <ChevronLeft size={18} /> Voltar
        </button>
        <h1 className="text-[17px] font-bold text-ink absolute left-1/2 -translate-x-1/2">Editar Progresso</h1>
      </div>

      <div className="mx-4 mt-3 bg-brand/10 rounded-2xl px-4 py-3 flex gap-2 items-start">
        <Pencil size={15} className="text-brand shrink-0 mt-0.5" />
        <p className="text-xs text-brand">
          Toque numa disciplina para alternar entre <b>Concluída → Cursando → Próxima → Futura</b>.
        </p>
      </div>

      <div className="mx-4 mt-3 flex flex-col gap-4 pb-2">
        {groups.map(g => (
          <div key={g.id}>
            <p className="text-[11px] uppercase tracking-wider text-muted mb-1 px-1">{g.label}</p>
            <div className="bg-card rounded-2xl overflow-hidden shadow-card divide-y divide-line">
              {g.items.map(s => {
                const st = STATUS[s.status];
                return (
                  <button key={s.id} onClick={() => onCycleStatus(s.id)}
                    className="w-full px-4 py-3 flex items-center gap-3 text-left active:bg-soft">
                    <span className="flex-1 min-w-0">
                      <span className="block text-[15px] text-ink truncate">{s.name}</span>
                      <span className="block text-xs text-muted">{s.id}</span>
                    </span>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${st.badge}`}>{st.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

