import { useState, useMemo, useEffect } from "react";
import { GraduationCap, MoreHorizontal, LayoutGrid, Calendar, Network, Star, LogOut, Moon, Sun } from "lucide-react";
import AuthScreen from "./AuthScreen";
import { getSession, setSession, getDisplayName } from "./auth";
import { loadUserData, saveUserData } from "./userData";
import { encryptSenha } from "./cryptoSuap";
import {
  requestNotificationPermission, getNotificationPermission,
  scheduleClassReminders, cancelClassReminders, checkAttendanceAlerts,
} from "./notifications";
import {
  DEFAULT_SUBJECTS, ATTENDANCE_META, SCHEDULE,
  buildSchedule, buildAttendanceMeta, buildSubjectColors, STATUS_ORDER,
} from "./curriculumData";
import { demoData } from "./demoData";
import { absState } from "./views/common";
import TabGeral from "./views/Geral";
import TabGrade from "./views/Grade";
import TabHorario from "./views/Horario";
import TabNotas from "./views/Notas";
import TabMais from "./views/Mais";
import EditarScreen from "./views/Editar";
import { SuapSheet, SobreSheet } from "./views/Sheets";

// ─── SHELL DO APP ────────────────────────────────────────────────────────────────
const WORKER_URL = "https://suap-sync.painel-academico-2026.workers.dev";

function Dashboard({ userKey, displayName, onLogout, demo, dark, onToggleDark }) {
  const [tab, setTab] = useState("geral");
  const [mais, setMais] = useState(null); // null | "editar"
  const [faltas, setFaltas] = useState({});
  const [statusOverrides, setStatusOverrides] = useState({});
  const [notas, setNotas] = useState({});
  const [horario, setHorario] = useState([]);
  const [horarioMeta, setHorarioMeta] = useState(null);
  const [hydratedFor, setHydratedFor] = useState(null);
  const [suapModal, setSuapModal] = useState(false);
  const [sobreModal, setSobreModal] = useState(false);
  const [suapLoading, setSuapLoading] = useState(false);
  const [suapError, setSuapError] = useState("");
  const openSuap = () => (demo ? onLogout() : setSuapModal(true));
  const [notifPermission, setNotifPermission] = useState(() => getNotificationPermission());

  useEffect(() => {
    setHydratedFor(null);
    let cancelled = false;
    // Dados agora ficam cifrados no localStorage; a decifragem é assíncrona.
    // Demonstração: dados fictícios em memória, nada é lido nem gravado.
    (demo ? Promise.resolve(demoData()) : loadUserData(userKey))
      .then((data) => {
        if (cancelled) return;
        setFaltas(data.faltas);
        setStatusOverrides(data.statusOverrides);
        setNotas(data.notas);
        setHorario(data.horario);
        setHorarioMeta(data.horarioMeta);
        setHydratedFor(userKey);
      })
      .catch(() => {
        // Sem chave de sessão (ex.: storage inconsistente) → exige novo login.
        if (!cancelled) onLogout();
      });
    return () => { cancelled = true; };
  }, [userKey]);

  useEffect(() => {
    if (demo || hydratedFor !== userKey) return;
    void saveUserData(userKey, { faltas, statusOverrides, notas, horario, horarioMeta });
  }, [hydratedFor, userKey, faltas, statusOverrides, notas, horario, horarioMeta]);

  // Horário e carga horária saem do SUAP (por aluno). Enquanto a conta não
  // sincronizou, buildSchedule/buildAttendanceMeta caem no fallback estático.
  const schedule = useMemo(
    () => (horario?.length ? buildSchedule(horario) : SCHEDULE),
    [horario]
  );
  const attendanceMeta = useMemo(
    () => (horario?.length ? buildAttendanceMeta(horario) : ATTENDANCE_META),
    [horario]
  );
  // Cor por índice sobre a paleta — serve qualquer conjunto de disciplinas.
  const subjectColors = useMemo(
    () => buildSubjectColors(schedule.flatMap(d => d.blocks.map(b => b.id))),
    [schedule]
  );

  // Reagenda lembretes de aula e reavalia alertas de falta ao carregar/mudar faltas.
  useEffect(() => {
    if (demo || hydratedFor !== userKey) return;
    scheduleClassReminders(schedule);
    checkAttendanceAlerts(attendanceMeta, faltas, userKey);
    return cancelClassReminders; // ao sair, os lembretes desta conta morrem junto
  }, [hydratedFor, userKey, faltas, schedule, attendanceMeta]);

  const subjects = useMemo(() => DEFAULT_SUBJECTS.map(s => ({
    ...s,
    status: statusOverrides[s.id] ?? "future",
    faltas: faltas[s.id] || 0,
  })), [statusOverrides, faltas]);

  function cycleStatus(id) {
    setStatusOverrides(prev => {
      const current = prev[id] || "future";
      const idx = STATUS_ORDER.indexOf(current);
      const next = STATUS_ORDER[(idx + 1) % STATUS_ORDER.length];
      return { ...prev, [id]: next };
    });
  }

  const stats = useMemo(() => {
    const done    = subjects.filter(s => s.status === "done").length;
    const current = subjects.filter(s => s.status === "current").length;
    const total   = subjects.length;
    return { done, current, total, pct: Math.round((done / total) * 100) };
  }, [subjects]);

  const doneSubs = subjects.filter(s => s.status === "done");

  // Badge de alerta na tab Notas: alguma disciplina em RF ou > 75% do limite.
  const notasAlert = subjects.some(s => {
    const st = absState(attendanceMeta[s.id], s.faltas);
    return s.status === "current" && st && (st.state === "danger" || st.pct >= 75);
  });

  async function sincronizarSUAP(matricula, senha) {
    setSuapLoading(true);
    setSuapError("");
    try {
      const post = async (payload) => {
        const r = await fetch(WORKER_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const d = await r.json().catch(() => ({}));
        return { r, d };
      };

      // A senha vai cifrada (RSA-OAEP). Se a cifragem local falhar, o sync falha.
      const user = matricula.trim();
      const senha_enc = await encryptSenha(senha);
      let { r: resp, d: data } = await post({ matricula: user, senha_enc });

      // TODO(remover): o Worker publicado ainda está sem o secret SUAP_PRIVATE_KEY.
      // Só nesse caso exato a senha segue protegida apenas pelo HTTPS; nenhum
      // outro erro provoca reenvio.
      if (resp.status === 500 && /chave de descriptografia não configurada/.test(data.erro || "")) {
        ({ r: resp, d: data } = await post({ matricula: user, senha }));
      }

      if (!resp.ok) throw new Error(data.erro || "Erro desconhecido");
      setFaltas(prev => ({ ...prev, ...data.faltas }));
      setStatusOverrides(prev => ({ ...prev, ...data.statusOverrides }));
      setNotas(prev => ({ ...prev, ...(data.notas || {}) }));
      // Horário é substituído, não mesclado: é a foto do período atual.
      // Worker antigo (sem STEP E) não manda o campo — aí preserva o que havia.
      if (Array.isArray(data.horario)) setHorario(data.horario);
      if (data.horarioMeta !== undefined) setHorarioMeta(data.horarioMeta);
      setSuapModal(false);

      // Após o 1º sync, oferece ativar notificações (se ainda não decidiu).
      if (getNotificationPermission() === "default") {
        const perm = await requestNotificationPermission();
        setNotifPermission(perm);
        if (perm === "granted") {
          scheduleClassReminders(buildSchedule(data.horario));
          checkAttendanceAlerts(buildAttendanceMeta(data.horario), { ...faltas, ...data.faltas }, userKey);
        }
      }
    } catch (err) {
      setSuapError(err.message);
    } finally {
      setSuapLoading(false);
    }
  }

  const NAV = [
    { id: "geral",   icon: LayoutGrid,     label: "Geral" },
    { id: "horario", icon: Calendar,       label: "Horário" },
    { id: "grade",   icon: Network,        label: "Grade" },
    { id: "notas",   icon: Star,           label: "Notas", badge: notasAlert },
    { id: "mais",    icon: MoreHorizontal, label: "Mais" },
  ];

  function goTab(id) {
    setTab(id);
    setMais(null);
  }

  async function enableNotifications() {
    const perm = await requestNotificationPermission();
    setNotifPermission(perm);
    if (perm === "granted") {
      scheduleClassReminders(schedule);
      checkAttendanceAlerts(attendanceMeta, faltas, userKey);
    }
  }

  return (
    <div className="min-h-screen bg-canvas lg:flex">
      {/* SIDEBAR — apenas desktop (lg+) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-card border-r border-line z-40">
        <div className="px-5 pt-6 pb-5 flex items-center gap-2.5 border-b border-line">
          <div className="w-9 h-9 rounded-xl bg-brand/10 flex items-center justify-center shrink-0">
            <GraduationCap size={20} className="text-brand" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink leading-tight truncate">Dashboard Acadêmico</p>
            <p className="text-[11px] text-muted truncate">Eng. Computação · IFMT</p>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {NAV.map(item => {
            const active = tab === item.id;
            return (
              <button key={item.id} onClick={() => goTab(item.id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                  active ? "bg-brand/10 text-brand" : "text-muted hover:bg-soft"}`}>
                <span className="relative">
                  <item.icon size={20} className={active ? "text-brand" : "text-muted"} />
                  {item.badge && <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-red-500" />}
                </span>
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="px-3 pb-4 pt-3 border-t border-line">
          <button onClick={onToggleDark}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-muted hover:bg-soft text-sm font-medium">
            {dark ? <Sun size={18} /> : <Moon size={18} />} {dark ? "Tema claro" : "Tema escuro"}
          </button>
          <button onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-500/10 text-sm font-medium transition-colors">
            <LogOut size={18} /> Sair
          </button>
        </div>
      </aside>

      {/* COLUNA DO APP — celular: 430px centralizado; desktop: à direita da sidebar */}
      <div className="min-h-screen flex flex-col max-w-[430px] mx-auto lg:max-w-none lg:mx-0 lg:ml-64 lg:flex-1 relative">
        {demo && (
          <div className="bg-brand text-white text-xs font-medium px-4 py-2 flex items-center justify-center gap-3">
            <span>Demonstração com dados fictícios</span>
            <button onClick={onLogout} className="underline font-bold">Sair</button>
          </div>
        )}
        <main className="flex-1 pb-24 lg:pb-10">
          <div className="lg:max-w-5xl lg:mx-auto lg:w-full">
            {tab === "geral"   && <TabGeral subjects={subjects} stats={stats} schedule={schedule} attendanceMeta={attendanceMeta} displayName={displayName} onGo={goTab} onOpenSuap={openSuap} />}
            {tab === "horario" && <TabHorario schedule={schedule} colors={subjectColors} meta={horarioMeta} onOpenSuap={openSuap} />}
            {tab === "grade"   && <TabGrade subjects={subjects} />}
            {tab === "notas"   && <TabNotas subjects={subjects} faltas={faltas} setFaltas={setFaltas} notas={notas} onOpenSuap={openSuap} attendanceMeta={attendanceMeta} />}
            {tab === "mais" && mais === null && (
              <TabMais displayName={displayName} dark={dark} onToggleDark={onToggleDark}
                notifPermission={demo ? "unsupported" : notifPermission}
                onEnableNotif={enableNotifications}
                onOpenSuap={demo ? null : openSuap}
                onOpenEditar={() => setMais("editar")}
                onOpenSobre={() => setSobreModal(true)}
                onLogout={onLogout} />
            )}
            {tab === "mais" && mais === "editar" && <EditarScreen subjects={subjects} onCycleStatus={cycleStatus} onBack={() => setMais(null)} />}
          </div>
        </main>

        {/* BOTTOM NAV — apenas celular (escondido no desktop) */}
        <nav className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-card border-t border-line z-50">
          <div className="flex">
            {NAV.map(item => {
              const active = tab === item.id;
              return (
                <button key={item.id} onClick={() => goTab(item.id)}
                  className="flex-1 flex flex-col items-center py-2 pt-3 gap-0.5 relative">
                  <span className="relative">
                    <item.icon size={22} className={active ? "text-brand" : "text-muted"} />
                    {item.badge && <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-red-500" />}
                  </span>
                  <span className={`text-[10px] font-medium ${active ? "text-brand" : "text-muted"}`}>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {suapModal && (
        <SuapSheet onSync={sincronizarSUAP}
          onClose={() => { setSuapModal(false); setSuapError(""); }}
          loading={suapLoading} error={suapError} />
      )}
      {sobreModal && <SobreSheet onClose={() => setSobreModal(false)} />}
    </div>
  );
}

export default function AcademicDashboard() {
  const [userKey, setUserKey] = useState(() => getSession());
  // ?demo abre direto a demonstração (link para portfólio).
  const [demo, setDemo] = useState(() => new URLSearchParams(window.location.search).has("demo"));
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem("painel-academico:theme");
    return saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  function toggleDark() {
    localStorage.setItem("painel-academico:theme", dark ? "light" : "dark");
    setDark(!dark);
  }

  if (!demo && !userKey) {
    return <AuthScreen onDemo={() => setDemo(true)} onAuthenticated={(key) => { setSession(key); setUserKey(key); }} />;
  }

  return (
    <Dashboard
      // remonta ao trocar de modo: o estado da demo nunca passa para uma conta real
      key={demo ? "demo" : `user:${userKey}`}
      demo={demo}
      dark={dark}
      onToggleDark={toggleDark}
      userKey={demo ? "demo" : userKey}
      displayName={demo ? "Visitante" : getDisplayName(userKey)}
      onLogout={() => {
        if (demo) {
          window.history.replaceState(null, "", window.location.pathname);
          setDemo(false);
          return;
        }
        setSession(null);
        setUserKey(null);
      }}
    />
  );
}
