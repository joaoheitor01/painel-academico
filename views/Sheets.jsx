import { useState, useEffect } from "react";
import {
  CheckCircle2, ChevronRight, ChevronLeft, GraduationCap, Calendar, Network, Minus, Plus, User, RefreshCw,
  Pencil, Moon, Sun, Info, Eye, EyeOff, Lock, Bell, BellOff,
} from "lucide-react";

function useEscape(fn) {
  useEffect(() => {
    const h = (e) => e.key === "Escape" && fn();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [fn]);
}

// ─── MODAL SUAP (bottom sheet) ─────────────────────────────────────────────────
export function SuapSheet({ onSync, onClose, loading, error }) {
  const [matricula, setMatricula] = useState("");
  const [senha, setSenha] = useState("");
  const [showPw, setShowPw] = useState(false);
  useEscape(onClose);

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-end lg:items-center justify-center" onClick={onClose}>
      <div className="w-full max-w-[430px] bg-card rounded-t-3xl lg:rounded-3xl px-5 pt-2 pb-8 lg:pb-6 lg:mb-0" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="w-10 h-1 bg-line rounded-full mx-auto mb-4 lg:hidden" />
        <div className="w-12 h-12 rounded-full bg-brand/10 flex items-center justify-center mx-auto mb-3 lg:mt-4">
          <RefreshCw size={22} className="text-brand" />
        </div>
        <h2 className="text-[20px] font-bold text-ink text-center">Sincronizar com SUAP</h2>
        <p className="text-sm text-muted text-center mt-1">Insira suas credenciais do SUAP para importar faltas e notas.</p>

        <form onSubmit={e => { e.preventDefault(); if (!loading && matricula && senha) onSync(matricula, senha); }}>
        <div className="mt-4 flex flex-col gap-3">
          <div>
            <label className="block text-sm font-medium text-ink mb-1.5">Matrícula</label>
            <input aria-label="Matrícula" value={matricula} onChange={e => setMatricula(e.target.value)}
              placeholder="Sua matrícula"
              className="w-full bg-soft rounded-xl px-3 py-3 text-sm text-ink placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-200" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1.5">Senha do SUAP</label>
            <div className="relative">
              <input aria-label="Senha do SUAP" autoComplete="off" type={showPw ? "text" : "password"} value={senha} onChange={e => setSenha(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-soft rounded-xl px-3 py-3 pr-10 text-sm text-ink placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-200" />
              <button type="button" onClick={() => setShowPw(v => !v)}
                aria-label={showPw ? "Ocultar senha" : "Mostrar senha"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-soft rounded-xl px-3 py-2.5 mt-3 flex gap-2">
          <span className="text-sm">ℹ️</span>
          <p className="text-xs text-muted">Suas credenciais são usadas apenas para sincronização e nunca são armazenadas.</p>
        </div>

        {error && (
          <div className="bg-red-500/10 rounded-xl px-3 py-2.5 mt-3">
            <p className="text-xs text-red-500">{error}</p>
          </div>
        )}

        <button type="submit" disabled={loading || !matricula || !senha}
          className="w-full mt-4 h-14 rounded-xl bg-brand text-white font-semibold disabled:opacity-50 transition-opacity">
          {loading ? "Sincronizando..." : "Sincronizar"}
        </button>
        <button type="button" onClick={onClose} disabled={loading}
          className="w-full text-brand text-center mt-3 font-medium">Cancelar</button>
        </form>
      </div>
    </div>
  );
}

// ─── MODAL SOBRE ───────────────────────────────────────────────────────────────
export function SobreSheet({ onClose }) {
  useEscape(onClose);
  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-end lg:items-center justify-center" onClick={onClose}>
      <div className="w-full max-w-[430px] bg-card rounded-t-3xl lg:rounded-3xl px-5 pt-2 pb-8 lg:pb-6 lg:mb-0" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="w-10 h-1 bg-line rounded-full mx-auto mb-4 lg:hidden" />
        <div className="w-12 h-12 rounded-full bg-brand/10 flex items-center justify-center mx-auto mb-3 lg:mt-4">
          <GraduationCap size={24} className="text-brand" />
        </div>
        <h2 className="text-[20px] font-bold text-ink text-center">Dashboard Acadêmico</h2>
        <p className="text-sm text-muted text-center mt-1">Engenharia de Computação · IFMT</p>
        <div className="mt-4 flex flex-col gap-2 text-sm text-muted">
          <div className="flex justify-between"><span>Versão</span><span className="text-ink font-medium">2026.2</span></div>
          <div className="flex justify-between"><span>Turma</span><span className="text-ink font-medium">ENC 2026/2</span></div>
        </div>
        <p className="text-xs text-muted text-center mt-4">Feito por e para estudantes. Dados locais no seu navegador.</p>
        <button onClick={onClose}
          className="w-full mt-4 h-12 rounded-xl bg-brand text-white font-semibold">Fechar</button>
      </div>
    </div>
  );
}

