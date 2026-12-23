import {
  CheckCircle2, ChevronRight, ChevronLeft, GraduationCap, Calendar, Network, Minus, Plus, User, RefreshCw,
  Pencil, Moon, Sun, Info, Eye, EyeOff, Lock, Bell, BellOff,
} from "lucide-react";
import { CourseHeader } from "./common";

// ─── FASE 5 · TAB MAIS ───────────────────────────────────────────────────────────
function SettingsRow({ icon: Icon, iconBg, label, onClick, trailing }) {
  return (
    <button onClick={onClick} className="w-full px-4 py-3.5 flex items-center gap-3 text-left active:bg-soft">
      <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        <Icon size={16} className="text-white" />
      </span>
      <span className="text-[15px] text-ink flex-1">{label}</span>
      {trailing ?? <ChevronRight size={16} className="text-muted/50" />}
    </button>
  );
}

function NotificationRow({ permission, onEnable }) {
  if (permission === "unsupported") return null;
  if (permission === "granted") {
    return (
      <div className="w-full px-4 py-3.5 flex items-center gap-3">
        <span className="w-8 h-8 rounded-xl bg-green-500 flex items-center justify-center shrink-0">
          <Bell size={16} className="text-white" />
        </span>
        <span className="text-[15px] text-ink flex-1">Notificações ativas</span>
        <CheckCircle2 size={18} className="text-emerald-500" />
      </div>
    );
  }
  if (permission === "denied") {
    return (
      <div className="w-full px-4 py-3.5 flex items-center gap-3">
        <span className="w-8 h-8 rounded-xl bg-gray-400 flex items-center justify-center shrink-0">
          <BellOff size={16} className="text-white" />
        </span>
        <span className="flex-1">
          <span className="block text-[15px] text-ink">Notificações bloqueadas</span>
          <span className="block text-xs text-muted">Ative nas configurações do navegador</span>
        </span>
      </div>
    );
  }
  // "default"
  return (
    <SettingsRow icon={Bell} iconBg="bg-brand" label="Ativar lembretes de aula" onClick={onEnable} />
  );
}

export default function TabMais({ dark, onToggleDark, displayName, notifPermission, onEnableNotif, onOpenSuap, onOpenEditar, onOpenSobre, onLogout }) {
  return (
    <div>
      <CourseHeader />

      {/* PERFIL */}
      <div className="bg-card mx-4 mt-4 rounded-2xl px-4 py-4 flex gap-3 items-center shadow-card">
        <div className="w-11 h-11 rounded-full bg-soft flex items-center justify-center shrink-0">
          <User size={22} className="text-muted" />
        </div>
        <div>
          <p className="text-[17px] font-bold text-ink leading-tight">{displayName}</p>
          <p className="text-[13px] text-muted">Estudante</p>
        </div>
      </div>

      {/* ACADÊMICO */}
      <div className="mx-4 mt-4">
        <p className="text-[11px] uppercase tracking-wider text-muted mb-2 px-1">Acadêmico</p>
        <div className="bg-card rounded-2xl overflow-hidden shadow-card divide-y divide-line">
          {onOpenSuap && <SettingsRow icon={RefreshCw} iconBg="bg-brand" label="Sincronizar SUAP" onClick={onOpenSuap} />}
          <SettingsRow icon={Pencil}    iconBg="bg-green-500"  label="Editar progresso" onClick={onOpenEditar} />
        </div>
      </div>

      {/* APP */}
      <div className="mx-4 mt-4">
        <p className="text-[11px] uppercase tracking-wider text-muted mb-2 px-1">App</p>
        <div className="bg-card rounded-2xl overflow-hidden shadow-card divide-y divide-line">
          <NotificationRow permission={notifPermission} onEnable={onEnableNotif} />
          <SettingsRow icon={dark ? Sun : Moon} iconBg="bg-slate-700" label={dark ? "Usar tema claro" : "Usar tema escuro"} onClick={onToggleDark} />
          <SettingsRow icon={Info} iconBg="bg-gray-500" label="Sobre o app" onClick={onOpenSobre} />
        </div>
      </div>

      {/* SAIR */}
      <div className="mx-4 mt-4 mb-2 bg-card rounded-2xl shadow-card">
        <button onClick={onLogout} className="w-full text-center text-red-500 py-3.5 font-medium">Sair</button>
      </div>
    </div>
  );
}

