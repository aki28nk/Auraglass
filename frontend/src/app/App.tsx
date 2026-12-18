import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppShell } from "../components/shell/AppShell";
import { DashboardPage } from "../components/modules/DashboardPage";
import { TasksPage } from "../components/modules/TasksPage";
import { TimePage } from "../components/modules/TimePage";
import { NotesPage } from "../components/modules/NotesPage";
import { SheetsPage } from "../components/modules/SheetsPage";
import { FinancePage } from "../components/modules/FinancePage";
import { SettingsPage } from "../components/modules/SettingsPage";
import { OnboardingPage } from "../components/modules/OnboardingPage";
import { loadState, saveState, type AppState, type NavKey, type Task, type Tx, type Note, id, todayISO } from "../lib/store";

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [active, setActive] = useState<NavKey>("dashboard");

  useEffect(() => { saveState(state); }, [state]);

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

  const api = useMemo(() => ({
    setTheme: (theme: AppState["theme"]) => setState(s => ({ ...s, theme })),
    completeOnboarding: (name: string, currency: "INR"|"USD", focus: string) =>
      setState(s => ({ ...s, profile: { name: name.trim() || "Friend", currency, focus: focus.trim() || "Stay organized" } })),
    updateProfile: (patch: Partial<NonNullable<AppState["profile"]>>) =>
      setState(s => ({ ...s, profile: { ...(s.profile ?? { name: "Friend", currency: "INR", focus: "" }), ...patch } })),
    addTask: (title: string, priority: Task["priority"], due: string, tag: string) =>
      setState(s => ({ ...s, tasks: [{ id: id(), title, priority, due, tag, done: false }, ...s.tasks] })),
    toggleTask: (taskId: string) => setState(s => ({ ...s, tasks: s.tasks.map(t => t.id === taskId ? { ...t, done: !t.done } : t) })),
    deleteTask: (taskId: string) => setState(s => ({ ...s, tasks: s.tasks.filter(t => t.id !== taskId) })),
    addTx: (tx: Omit<Tx, "id" | "date">) => setState(s => ({ ...s, txs: [{ ...tx, id: id(), date: todayISO() }, ...s.txs] })),
    deleteTx: (txId: string) => setState(s => ({ ...s, txs: s.txs.filter(t => t.id !== txId) })),
    addNote: (title: string, body: string) => setState(s => ({ ...s, notes: [{ id: id(), title, body, pinned: false, updatedAt: new Date().toISOString() }, ...s.notes] })),
    deleteNote: (noteId: string) => setState(s => ({ ...s, notes: s.notes.filter(n => n.id !== noteId) })),
    togglePinNote: (noteId: string) => setState(s => ({ ...s, notes: s.notes.map(n => n.id===noteId?{...n,pinned:!n.pinned}:n) })),
    startTimer: () => setState(s => ({ ...s, timer: { ...s.timer, running: s.timer.secondsLeft > 0 } })),
    pauseTimer: () => setState(s => ({ ...s, timer: { ...s.timer, running: false } })),
    resetTimer: (seconds = 25*60) => setState(s => ({ ...s, timer: { ...s.timer, running: false, secondsLeft: seconds } })),
    setTimerSeconds: (seconds: number) => setState(s => ({ ...s, timer: { running: false, secondsLeft: seconds, label: s.timer.label } })),
  }), []);

  if (!state.profile) {
    return (
      <div className={`theme-root theme-${state.theme}`}>
        <div className="ambient ambient-a" />
        <div className="ambient ambient-b" />
        <OnboardingPage onComplete={api.completeOnboarding} />
      </div>
    );
  }

  const page = (() => {
    switch (active) {
      case "dashboard": return <DashboardPage state={state} onNavigate={setActive} />;
      case "tasks": return <TasksPage state={state} onAdd={api.addTask} onToggle={api.toggleTask} onDelete={api.deleteTask} />;
      case "time": return <TimePage state={state} onStart={api.startTimer} onPause={api.pauseTimer} onReset={api.resetTimer} onSetSeconds={api.setTimerSeconds} />;
      case "notes": return <NotesPage state={state} onAdd={api.addNote} onDelete={api.deleteNote} onTogglePin={api.togglePinNote} />;
      case "sheets": return <SheetsPage state={state} />;
      case "finance": return <FinancePage state={state} onAdd={api.addTx} onDelete={api.deleteTx} />;
      case "settings": return <SettingsPage state={state} onThemeChange={api.setTheme} onUpdateProfile={api.updateProfile} />;
      default: return <DashboardPage state={state} onNavigate={setActive} />;
    }
  })();

  return (
    <div className={`theme-root theme-${state.theme}`}>
      <div className="ambient ambient-a" />
      <div className="ambient ambient-b" />
      <div className="ambient ambient-c" />
      <AppShell active={active} onNavigate={setActive} profileName={state.profile.name}>
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {page}
          </motion.div>
        </AnimatePresence>
      </AppShell>
    </div>
  );
}
