import { useEffect, useMemo, useState } from "react";
import { AppShell } from "../components/shell/AppShell";
import { DashboardPage } from "../components/modules/DashboardPage";
import { TasksPage } from "../components/modules/TasksPage";
import { TimePage } from "../components/modules/TimePage";
import { NotesPage } from "../components/modules/NotesPage";
import { SheetsPage } from "../components/modules/SheetsPage";
import { FinancePage } from "../components/modules/FinancePage";
import { SettingsPage } from "../components/modules/SettingsPage";
import { OnboardingPage } from "../components/modules/OnboardingPage";
import { ProfilePage } from "../components/modules/ProfilePage";
import { AiPage } from "../components/modules/AiPage";
import { loadState, saveState, type AppState, type NavKey, type Task, type Tx, id, todayISO, resolveTheme, haptic } from "../lib/store";

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [active, setActive] = useState<NavKey>("dashboard");
  const [history, setHistory] = useState<NavKey[]>([]);

  // Debounced persistence keeps typing and navigation smooth.
  useEffect(() => {
    const t = window.setTimeout(() => saveState(state), 220);
    return () => window.clearTimeout(t);
  }, [state]);

  useEffect(() => {
    if (!state.timer.running) return;
    const t = window.setInterval(() => {
      setState((s) => {
        if (!s.timer.running) return s;
        if (s.timer.secondsLeft <= 1) return { ...s, timer: { ...s.timer, secondsLeft: 0, running: false } };
        return { ...s, timer: { ...s.timer, secondsLeft: s.timer.secondsLeft - 1 } };
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [state.timer.running]);

  const navigate = (next: NavKey) => {
    if (active === next) return;
    setHistory(h => [...h.slice(-10), active]);
    setActive(next);
  };
  const goBack = () => {
    haptic(6);
    if (history.length === 0) {
      setActive("dashboard");
      return;
    }
    setHistory(h => h.slice(0, -1));
    setActive(history[history.length - 1]);
  };

  // Handle Android back button / browser back to avoid exiting app unexpectedly
  useEffect(() => {
    const pushState = () => {
      try { window.history.pushState({ ak: true }, ""); } catch {}
    };
    pushState();
    const onPop = () => { goBack(); pushState(); };
    window.addEventListener("popstate", onPop);

    // Capacitor native back button (safe if plugin exists)
    let remove: any;
    (async () => {
      try {
        const mod: any = await import("@capacitor/app");
        remove = await mod.App.addListener("backButton", () => {
          if (history.length > 0) goBack();
          // On the home page we intentionally keep the app open.
        });
      } catch {}
    })();
    return () => { window.removeEventListener("popstate", onPop); try { remove?.remove?.(); } catch {} };
  }, [history.length]);

  const api = useMemo(() => ({
    setThemeMode: (themeMode: AppState["themeMode"]) => setState(s => ({ ...s, themeMode })),
    cycleThemeMode: () => {
      haptic(6);
      setState(s => ({ ...s, themeMode: s.themeMode === "light" ? "dark" : s.themeMode === "dark" ? "auto" : "light" }));
    },
    completeOnboarding: (name: string, currency: "INR"|"USD", focus: string) =>
      setState(s => ({ ...s, profile: { name: name.trim() || "Friend", currency, focus: focus.trim() || "Stay organized", role: "", bio: "" } })),
    updateProfile: (patch: Partial<NonNullable<AppState["profile"]>>) =>
      setState(s => ({ ...s, profile: { ...(s.profile ?? { name: "Friend", currency: "INR", focus: "", role:"", bio:"" }), ...patch } })),
    addTask: (title: string, priority: Task["priority"], due: string, tag: string) =>
      setState(s => ({ ...s, tasks: [{ id: id(), title, priority, due, tag, done: false, createdAt: new Date().toISOString() }, ...s.tasks] })),
    toggleTask: (taskId: string) => setState(s => ({ ...s, tasks: s.tasks.map(t => t.id === taskId ? { ...t, done: !t.done } : t) })),
    deleteTask: (taskId: string) => setState(s => ({ ...s, tasks: s.tasks.filter(t => t.id !== taskId) })),
    addTx: (tx: Omit<Tx, "id" | "date"> & { date?: string }) => setState(s => ({ ...s, txs: [{ ...tx, id: id(), date: tx.date || todayISO() }, ...s.txs] })),
    deleteTx: (txId: string) => setState(s => ({ ...s, txs: s.txs.filter(t => t.id !== txId) })),
    addNote: (title: string, body: string, tag: "All"|"Specs"|"To-Do" = "All") => setState(s => ({ ...s, notes: [{ id: id(), title, body, pinned: false, tag, updatedAt: new Date().toISOString() }, ...s.notes] })),
    updateNote: (noteId: string, patch: Partial<{title:string;body:string;tag:"All"|"Specs"|"To-Do"}>) => setState(s => ({ ...s, notes: s.notes.map(n => n.id===noteId?{...n,...patch,updatedAt:new Date().toISOString()}:n) })),
    deleteNote: (noteId: string) => setState(s => ({ ...s, notes: s.notes.filter(n => n.id !== noteId) })),
    togglePinNote: (noteId: string) => setState(s => ({ ...s, notes: s.notes.map(n => n.id===noteId?{...n,pinned:!n.pinned, updatedAt:new Date().toISOString()}:n) })),
    addSheetRow: (category:string, planned:number, actual:number) => setState(s => ({ ...s, sheetRows: [...s.sheetRows, {id:id(), category, planned, actual}] })),
    deleteSheetRow: (rowId:string) => setState(s => ({ ...s, sheetRows: s.sheetRows.filter(r=>r.id!==rowId) })),
    startTimer: () => setState(s => ({ ...s, timer: { ...s.timer, running: s.timer.secondsLeft > 0 } })),
    pauseTimer: () => setState(s => ({ ...s, timer: { ...s.timer, running: false } })),
    resetTimer: (seconds = 25*60) => setState(s => ({ ...s, timer: { ...s.timer, running: false, secondsLeft: seconds } })),
    setTimerSeconds: (seconds: number) => setState(s => ({ ...s, timer: { running: false, secondsLeft: seconds, label: s.timer.label } })),
    setSelectedDay: (day:number) => setState(s => ({ ...s, selectedDay: day })),
    addChat: (role:"user"|"assistant", text:string) => setState(s => ({ ...s, chats: [...s.chats, {id:id(), role, text, at:new Date().toISOString()}] })),
    clearChats: () => setState(s => ({ ...s, chats: [{ id: id(), role: "assistant", text: "Hi! I'm Aki AI — your built-in planner assistant. Ask me to add tasks, log money, create notes, or summarize progress.", at: new Date().toISOString() }] })),
  }), []);

  const resolvedTheme = useMemo(() => resolveTheme(state.themeMode, state.theme), [state.themeMode, state.theme]);
  useEffect(() => {
    if (state.themeMode !== "auto") return;
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const fn = () => setState(s => ({ ...s })); // trigger rerender
    mq?.addEventListener?.("change", fn);
    return () => mq?.removeEventListener?.("change", fn);
  }, [state.themeMode]);

  if (!state.profile) {
    return (
      <div className={`theme-root theme-${resolvedTheme}`}>
        <div className="ambient ambient-a" /><div className="ambient ambient-b" /><div className="ambient ambient-c" />
        <OnboardingPage onComplete={api.completeOnboarding} />
      </div>
    );
  }

  const page = (() => {
    switch (active) {
      case "dashboard": return <DashboardPage state={state} onNavigate={navigate} onSelectDay={api.setSelectedDay} />;
      case "tasks": return <TasksPage state={state} onAdd={api.addTask} onToggle={api.toggleTask} onDelete={api.deleteTask} />;
      case "time": return <TimePage state={state} onStart={api.startTimer} onPause={api.pauseTimer} onReset={api.resetTimer} onSetSeconds={api.setTimerSeconds} />;
      case "notes": return <NotesPage state={state} onAdd={api.addNote} onDelete={api.deleteNote} onTogglePin={api.togglePinNote} onUpdate={api.updateNote} />;
      case "sheets": return <SheetsPage state={state} onAddRow={api.addSheetRow} onDeleteRow={api.deleteSheetRow} />;
      case "finance": return <FinancePage state={state} onAdd={api.addTx} onDelete={api.deleteTx} />;
      case "settings": return <SettingsPage state={state} onThemeModeChange={api.setThemeMode} onUpdateProfile={api.updateProfile} onNavigate={navigate} />;
      case "profile": return <ProfilePage state={state} onUpdateProfile={api.updateProfile} onNavigate={navigate} />;
      case "ai": return <AiPage state={state} onAddChat={api.addChat} onClear={api.clearChats} onAddTask={api.addTask} onAddTx={api.addTx} onAddNote={api.addNote} onSetTimer={api.setTimerSeconds} onStartTimer={api.startTimer} />;
      default: return <DashboardPage state={state} onNavigate={navigate} onSelectDay={api.setSelectedDay} />;
    }
  })();

  return (
    <div className={`theme-root theme-${resolvedTheme}`}>
      <div className="ambient ambient-a" /><div className="ambient ambient-b" /><div className="ambient ambient-c" />
      <AppShell
        active={active}
        onNavigate={navigate}
        onBack={goBack}
        canBack={history.length>0}
        profileName={state.profile.name}
        themeMode={state.themeMode}
        onCycleThemeMode={api.cycleThemeMode}
      >
        <div key={active} className="page-transition">
          {page}
        </div>
      </AppShell>
    </div>
  );
}
