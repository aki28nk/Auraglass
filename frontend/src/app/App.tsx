import { useEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "../components/shell/AppShell";
import { DashboardPage } from "../components/modules/DashboardPage";
import { TasksPage } from "../components/modules/TasksPage";
import { TimePage } from "../components/modules/TimePage";
import { NotesPage } from "../components/modules/NotesPage";
import { SheetsPage } from "../components/modules/SheetsPage";
import { FinancePage } from "../components/modules/FinancePage";
import { LedgerPage } from "../components/modules/LedgerPage";
import { SettingsPage } from "../components/modules/SettingsPage";
import { OnboardingPage } from "../components/modules/OnboardingPage";
import { ProfilePage } from "../components/modules/ProfilePage";
import { AvatarPage } from "../components/modules/AvatarPage";
import { AiPage } from "../components/modules/AiPage";
import { UpdateModal } from "../components/modules/UpdateModal";
import {
  loadState, saveState, accentVars, APP_VERSION, compareVersions, resolveTheme, haptic,
  id, todayISO, round2, DEFAULT_AVATAR,
  type AppState, type NavKey, type Task, type Tx, type Note, type TodoItem, type Bill, type LedgerEntry,
  type AccentKey, type ThemeMode,
} from "../lib/store";
import { checkForUpdate, type UpdateInfo } from "../lib/update";

type NewTx = Omit<Tx, "id" | "date"> & { date?: string };
type NewNoteTag = Note["tag"];

function PlaceArt({ accent }: { accent: string }) {
  // Abstract art motifs inspired by Tamil Nadu places / theme names.
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.2, opacity: 0.55 };
  return (
    <div className="place-art" aria-hidden="true" style={{ color: "var(--accent)" }}>
      <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pa-g1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--accent-2)" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        {accent === "chennai" && (
          <g>
            {/* Marina beach waves */}
            <path d="M0 600 C160 560 300 640 480 590 C660 540 820 640 1000 590 C1100 560 1160 580 1200 570 L1200 800 L0 800 Z" fill="url(#pa-g1)" />
            <path d="M0 640 C180 610 320 670 500 630 C700 590 860 670 1040 630 C1120 610 1170 620 1200 615" {...common} />
            <path d="M0 690 C200 660 360 710 560 680 C760 650 920 710 1100 680 L1200 670" {...common} opacity={0.35} />
            <path d="M0 735 C220 710 380 750 600 725 C820 700 980 745 1200 720" {...common} opacity={0.2} />
            {/* Sunrise/sunset */}
            <circle cx="860" cy="260" r="78" fill="var(--accent-2)" opacity="0.12">
              <animate attributeName="r" values="78;86;78" dur="8s" repeatCount="indefinite" />
            </circle>
            {/* Lighthouse (Marina) */}
            <path d="M840 520 L860 360 L900 360 L920 520 Z" fill="url(#pa-g1)" stroke="var(--accent)" strokeWidth="1" opacity="0.55" />
            <rect x="855" y="340" width="50" height="26" rx="4" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.5" />
            <path d="M852 340 L908 340 L900 320 L860 320 Z" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.5" />
            {/* Napier Bridge arch */}
            <path d="M140 540 C220 430 360 430 440 540" fill="none" stroke="var(--accent)" strokeWidth="1.4" opacity="0.35" />
            <path d="M170 540 C240 455 340 455 410 540" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.25" />
            <path d="M120 540 L460 540" stroke="var(--accent)" strokeWidth="1" opacity="0.3" />
            {/* Central station-esque silhouette */}
            <path d="M980 520 L980 430 L1015 400 L1050 430 L1050 390 L1095 360 L1140 390 L1140 520 Z" fill="url(#pa-g1)" stroke="var(--accent)" strokeWidth="1" opacity="0.35" />
            <circle cx="1095" cy="420" r="16" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.3" />
            {/* Flying gulls */}
            <path d="M620 260 C640 245 660 245 680 260" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.25"><animateTransform attributeName="transform" type="translate" values="0 0; 20 -10; 0 0" dur="10s" repeatCount="indefinite"/></path>
            <path d="M700 300 C715 290 730 290 745 300" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.2"><animateTransform attributeName="transform" type="translate" values="0 0; -15 -8; 0 0" dur="12s" repeatCount="indefinite"/></path>
          </g>
        )}
        {accent === "mylapore" && (
          <g>
            <circle cx="960" cy="260" r="140" fill="url(#pa-g1)" />
            <path d="M960 120 L1015 240 L1140 240 L1040 315 L1075 430 L960 360 L845 430 L880 315 L780 240 L905 240 Z" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.28" />
            <path d="M150 620 C260 560 360 560 470 620 C580 680 680 680 790 620" {...common} />
          </g>
        )}
        {accent === "maravali" && (
          <g>
            <path d="M200 700 C260 560 320 560 380 700" {...common} />
            <path d="M320 700 C400 520 480 520 560 700" {...common} />
            <path d="M480 700 C560 540 640 540 720 700" {...common} />
            <path d="M640 700 C720 560 800 560 860 700" {...common} />
            <ellipse cx="900" cy="260" rx="180" ry="120" fill="url(#pa-g1)" />
          </g>
        )}
        {(accent === "temple" || accent === "thanjavur" || accent === "kumbakonam") && (
          <g>
            <path d="M820 560 L940 260 L1060 560 Z" fill="url(#pa-g1)" stroke="var(--accent)" strokeWidth="1" opacity="0.5" />
            <path d="M860 560 L940 340 L1020 560" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.35" />
            <path d="M900 560 L940 420 L980 560" fill="none" stroke="var(--accent-3)" strokeWidth="1" opacity="0.35" />
            <path d="M760 560 L1120 560" {...common} />
            <path d="M740 600 L1140 600" {...common} opacity={0.25} />
          </g>
        )}
        {accent === "chettinad" && (
          <g>
            {[0,1,2,3,4].map((i) => <rect key={i} x={700 + i*70} y={220 + (i%2)*30} width="46" height="46" rx="6" fill="none" stroke="var(--accent)" strokeWidth="1" opacity={0.28} transform={`rotate(${15+i*8} ${723+i*70} ${243+(i%2)*30})`} />)}
            <path d="M100 640 L1100 640" {...common} opacity={0.2} />
            <path d="M140 680 C300 640 420 700 600 660 C780 620 920 700 1080 660" {...common} />
          </g>
        )}
        {accent === "silambu" && (
          <g>
            <circle cx="920" cy="320" r="160" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.18" />
            <circle cx="920" cy="320" r="110" fill="none" stroke="var(--accent-2)" strokeWidth="1" opacity="0.22" />
            <circle cx="920" cy="320" r="60" fill="url(#pa-g1)" />
            <path d="M860 320 C880 280 960 280 980 320 C960 360 880 360 860 320 Z" fill="none" stroke="var(--accent)" strokeWidth="1" opacity="0.3" />
          </g>
        )}
        {accent === "palani" && (
          <g>
            <path d="M0 620 L180 420 L360 560 L560 340 L760 520 L980 300 L1200 460 L1200 800 L0 800 Z" fill="url(#pa-g1)" />
            <path d="M0 620 L180 420 L360 560 L560 340 L760 520 L980 300 L1200 460" fill="none" stroke="var(--accent)" strokeWidth="1.2" opacity="0.3" />
          </g>
        )}
        {accent === "trichy" && (
          <g>
            <path d="M700 640 L760 520 L820 640 Z M820 640 L880 500 L940 640 Z M940 640 L1000 520 L1060 640 Z" fill="url(#pa-g1)" stroke="var(--accent)" strokeWidth="1" opacity="0.45" />
            <path d="M0 680 C200 650 380 700 600 660 C820 620 1000 700 1200 660" {...common} />
          </g>
        )}
        {accent === "tamilsilk" && (
          <g>
            {[0,1,2,3,4,5,6].map((i) => <path key={i} d={`M${100+i*150} 120 C${160+i*150} 260 ${40+i*150} 420 ${120+i*150} 700`} fill="none" stroke="var(--accent)" strokeWidth="1" opacity={0.16 + (i%3)*0.04} />)}
            <path d="M0 700 C300 660 600 740 900 680 C1000 660 1100 700 1200 690" fill="url(#pa-g1)" opacity="0.8" />
          </g>
        )}
        {["lilac","rose","mint","amber","ocean"].includes(accent) && (
          <g>
            <circle cx="980" cy="260" r="180" fill="url(#pa-g1)" />
            <circle cx="220" cy="620" r="140" fill="url(#pa-g1)" opacity="0.6" />
          </g>
        )}
      </svg>
    </div>
  );
}

function LiquidBackground({ accent }: { accent: string }) {
  return (
    <div className="liquid-bg" aria-hidden="true">
      <span className="moving-gradient" />
      <PlaceArt accent={accent} />
      <span className="liquid-blob blob-1" />
      <span className="liquid-blob blob-2" />
      <span className="liquid-blob blob-3" />
    </div>
  );
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [active, setActive] = useState<NavKey>("dashboard");
  const [history, setHistory] = useState<NavKey[]>([]);
  const [systemDark, setSystemDark] = useState(() => !!window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [chennaiSparkle, setChennaiSparkle] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setShowSplash(false), 1400); return () => window.clearTimeout(t); }, []);
  useEffect(() => {
    if (state.accent === "chennai") {
      setChennaiSparkle(true);
      const t = window.setTimeout(() => setChennaiSparkle(false), 1400);
      return () => window.clearTimeout(t);
    }
    setChennaiSparkle(false);
  }, [state.accent]);

  // Debounced persistence keeps typing and navigation smooth.
  useEffect(() => {
    const timer = window.setTimeout(() => saveState(state), 220);
    return () => window.clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (!state.timer.running) return;
    const timer = window.setInterval(() => {
      setState((s) => {
        if (!s.timer.running) return s;
        if (s.timer.secondsLeft <= 1) return { ...s, timer: { ...s.timer, secondsLeft: 0, running: false } };
        return { ...s, timer: { ...s.timer, secondsLeft: s.timer.secondsLeft - 1 } };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [state.timer.running]);

  // A gentle haptic pulse when a focus session completes.
  const wasRunning = useRef(false);
  useEffect(() => {
    const running = state.timer.running;
    if (!running && wasRunning.current && state.timer.secondsLeft === 0) haptic(18);
    wasRunning.current = running;
  }, [state.timer.running, state.timer.secondsLeft]);

  useEffect(() => {
    document.documentElement.lang = state.language === "ta" ? "ta" : "en";
  }, [state.language]);

  // Check for a newer published version on launch, on resume and when back online.
  useEffect(() => {
    let alive = true;
    let inFlight = false;
    let lastSuccess = 0;

    const run = () => {
      if (inFlight) return;
      if (lastSuccess && Date.now() - lastSuccess < 30_000) return;
      inFlight = true;
      checkForUpdate()
        .then((info) => {
          inFlight = false;
          if (!info) return;
          lastSuccess = Date.now();
          if (alive && compareVersions(info.version, APP_VERSION) > 0) setUpdateInfo(info);
        })
        .catch(() => {
          inFlight = false;
        });
    };

    run();
    const onVisible = () => {
      if (document.visibilityState === "visible") run();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", run);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", run);
    };
  }, []);

  const navigate = (next: NavKey) => {
    if (active === next) return;
    setHistory((h) => [...h.slice(-10), active]);
    setActive(next);
  };
  const goBack = () => {
    haptic(6);
    if (history.length === 0) {
      setActive("dashboard");
      return;
    }
    setHistory((h) => h.slice(0, -1));
    setActive(history[history.length - 1]);
  };

  // Keep Android/browser back inside the app instead of exiting abruptly.
  useEffect(() => {
    const pushState = () => {
      try { window.history.pushState({ ak: true }, ""); } catch { /* ignore */ }
    };
    pushState();
    const onPop = () => { goBack(); pushState(); };
    window.addEventListener("popstate", onPop);

    let remove: any;
    (async () => {
      try {
        const mod: any = await import("@capacitor/app");
        remove = await mod.App.addListener("backButton", () => {
          if (history.length > 0) goBack();
        });
      } catch { /* web */ }
    })();
    return () => {
      window.removeEventListener("popstate", onPop);
      try { remove?.remove?.(); } catch { /* ignore */ }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history.length]);

  const api = useMemo(() => ({
    setThemeMode: (themeMode: ThemeMode) => setState((s) => ({ ...s, themeMode })),
    setMenuMotion: (menuMotion: "flow-vertical" | "flow-horizontal" | "calm") => setState((s) => ({ ...s, menuMotion })),
    cycleThemeMode: () => {
      haptic(6);
      setState((s) => ({ ...s, themeMode: s.themeMode === "light" ? "dark" : s.themeMode === "dark" ? "amoled" : s.themeMode === "amoled" ? "auto" : "light" }));
    },
    setLanguage: (language: AppState["language"]) => setState((s) => ({ ...s, language })),
    setAccent: (accent: AccentKey) => setState((s) => ({ ...s, accent })),
    setTransparency: (transparency: number) => setState((s) => ({
      ...s,
      transparency: Math.max(0, Math.min(100, Number.isFinite(transparency) ? Math.round(transparency) : s.transparency)),
    })),
    setGlassBlur: (glassBlur: number) => setState((s) => ({
      ...s,
      glassBlur: Math.max(0, Math.min(100, Number.isFinite(glassBlur) ? Math.round(glassBlur) : s.glassBlur)),
    })),
    completeOnboarding: (name: string, currency: "INR" | "USD", focus: string) =>
      setState((s) => ({
        ...s,
        introSeen: true,
        profile: { name: name.trim() || "Friend", currency, focus: focus.trim(), role: "", bio: "", avatar: { ...DEFAULT_AVATAR } },
      })),
    updateProfile: (patch: Partial<NonNullable<AppState["profile"]>>) =>
      setState((s) => ({
        ...s,
        profile: {
          ...(s.profile ?? { name: "Friend", currency: "INR" as const, focus: "", role: "", bio: "", avatar: { ...DEFAULT_AVATAR } }),
          ...patch,
        },
      })),
    addTask: (title: string, priority: Task["priority"], due: string, tag: string) =>
      setState((s) => ({ ...s, tasks: [{ id: id(), title, priority, due, tag, done: false, createdAt: new Date().toISOString() }, ...s.tasks] })),
    toggleTask: (taskId: string) => setState((s) => ({ ...s, tasks: s.tasks.map((t) => t.id === taskId ? { ...t, done: !t.done } : t) })),
    deleteTask: (taskId: string) => setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== taskId) })),
    addTx: (tx: NewTx) => setState((s) => ({ ...s, txs: [{ ...tx, amount: round2(tx.amount), id: id(), date: tx.date || todayISO() }, ...s.txs] })),
    deleteTx: (txId: string) => setState((s) => ({ ...s, txs: s.txs.filter((t) => t.id !== txId) })),
    addNote: (title: string, body: string, tag: NewNoteTag = "All") =>
      setState((s) => ({
        ...s,
        notes: [{ id: id(), title, body, pinned: false, tag, updatedAt: new Date().toISOString(), todos: [] }, ...s.notes],
      })),
    updateNote: (noteId: string, patch: Partial<{ title: string; body: string; tag: NewNoteTag }>) =>
      setState((s) => ({ ...s, notes: s.notes.map((n) => n.id === noteId ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n) })),
    deleteNote: (noteId: string) => setState((s) => ({ ...s, notes: s.notes.filter((n) => n.id !== noteId) })),
    togglePinNote: (noteId: string) =>
      setState((s) => ({ ...s, notes: s.notes.map((n) => n.id === noteId ? { ...n, pinned: !n.pinned, updatedAt: new Date().toISOString() } : n) })),
    addTodoToNote: (noteId: string, text: string) => setState((s) => ({
      ...s,
      notes: s.notes.map((n) => n.id === noteId
        ? { ...n, todos: [...n.todos, { id: id(), text, done: false }], updatedAt: new Date().toISOString() }
        : n),
    })),
    toggleTodo: (noteId: string, todoId: string) => setState((s) => ({
      ...s,
      notes: s.notes.map((n) => n.id === noteId
        ? { ...n, todos: n.todos.map((td) => td.id === todoId ? { ...td, done: !td.done } : td), updatedAt: new Date().toISOString() }
        : n),
    })),
    deleteTodo: (noteId: string, todoId: string) => setState((s) => ({
      ...s,
      notes: s.notes.map((n) => n.id === noteId
        ? { ...n, todos: n.todos.filter((td) => td.id !== todoId), updatedAt: new Date().toISOString() }
        : n),
    })),
    addGlobalTodo: (text: string, noteTitle?: string) => setState((s) => {
      const wanted = (noteTitle || "").trim().toLowerCase();
      const existing = wanted
        ? s.notes.find((n) => n.title.trim().toLowerCase() === wanted || n.title.trim().toLowerCase().includes(wanted))
        : s.notes.find((n) => n.tag === "To-Do" || ["to-do", "todo"].includes(n.title.trim().toLowerCase()));
      const todo: TodoItem = { id: id(), text, done: false };
      const now = new Date().toISOString();
      if (existing) {
        return {
          ...s,
          notes: s.notes.map((n) => n.id === existing.id ? { ...n, todos: [...n.todos, todo], updatedAt: now } : n),
        };
      }
      return {
        ...s,
        notes: [
          { id: id(), title: noteTitle?.trim() || "To-Do", body: "", pinned: false, tag: "To-Do" as const, updatedAt: now, todos: [todo] },
          ...s.notes,
        ],
      };
    }),
    removeTodoByText: (query: string) => setState((s) => {
      const q = query.trim().toLowerCase();
      if (!q) return s;
      let removed = false;
      const notes = s.notes.map((n) => {
        const todos = n.todos.filter((td) => {
          if (removed) return true;
          const text = td.text.toLowerCase();
          if (text.includes(q) || q.includes(text)) {
            removed = true;
            return false;
          }
          return true;
        });
        return todos.length === n.todos.length ? n : { ...n, todos, updatedAt: new Date().toISOString() };
      });
      return removed ? { ...s, notes } : s;
    }),
    addMemory: (text: string) => setState((s) => ({
      ...s,
      memories: [{ id: id(), text, createdAt: new Date().toISOString() }, ...s.memories],
    })),
    deleteMemory: (memoryId: string) => setState((s) => ({ ...s, memories: s.memories.filter((m) => m.id !== memoryId) })),
    addBill: (name: string, amount: number, dueDay: number, frequency: Bill["frequency"]) =>
      setState((s) => ({
        ...s,
        bills: [{ id: id(), name, amount: round2(amount), dueDay, frequency, paid: false, createdAt: new Date().toISOString() }, ...s.bills],
      })),
    toggleBillPaid: (billId: string) => setState((s) => ({ ...s, bills: s.bills.map((b) => b.id === billId ? { ...b, paid: !b.paid } : b) })),
    deleteBill: (billId: string) => setState((s) => ({ ...s, bills: s.bills.filter((b) => b.id !== billId) })),
    addLedgerEntry: (person: string, type: LedgerEntry["type"], amount: number, note: string) =>
      setState((s) => ({
        ...s,
        ledger: [{ id: id(), person, type, amount: round2(amount), note, status: "awaiting", createdAt: new Date().toISOString() }, ...s.ledger],
      })),
    setLedgerStatus: (entryId: string, status: LedgerEntry["status"]) =>
      setState((s) => ({ ...s, ledger: s.ledger.map((e) => e.id === entryId ? { ...e, status } : e) })),
    deleteLedger: (entryId: string) => setState((s) => ({ ...s, ledger: s.ledger.filter((e) => e.id !== entryId) })),
    contraSettle: (person: string) => setState((s) => {
      const key = person.trim().toLowerCase();
      if (!key) return s;
      const open = s.ledger.filter((e) => e.person.trim().toLowerCase() === key && e.status !== "settled");
      const receive = open.filter((e) => e.type === "receivable").reduce((a, b) => a + b.amount, 0);
      const pay = open.filter((e) => e.type === "payable").reduce((a, b) => a + b.amount, 0);
      if (receive <= 0 || pay <= 0) return s;
      const net = Math.round((receive - pay) * 100) / 100;
      const displayPerson = open[0].person;
      const rest = s.ledger.filter((e) => !(e.person.trim().toLowerCase() === key && e.status !== "settled"));
      if (Math.abs(net) < 0.005) return { ...s, ledger: rest };
      const combined: LedgerEntry = {
        id: id(),
        person: displayPerson,
        type: net > 0 ? "receivable" : "payable",
        amount: round2(Math.abs(net)),
        note: "Contra net",
        status: "awaiting",
        createdAt: new Date().toISOString(),
      };
      return { ...s, ledger: [combined, ...rest] };
    }),
    addSheetRow: (category: string, planned: number, actual: number) =>
      setState((s) => ({ ...s, sheetRows: [...s.sheetRows, { id: id(), category, planned: round2(planned), actual: round2(actual) }] })),
    deleteSheetRow: (rowId: string) => setState((s) => ({ ...s, sheetRows: s.sheetRows.filter((r) => r.id !== rowId) })),
    startTimer: () => setState((s) => {
      const total = Math.max(1, s.timer.totalSeconds || s.timer.secondsLeft || 25 * 60);
      const secondsLeft = s.timer.secondsLeft > 0 ? s.timer.secondsLeft : total;
      return { ...s, timer: { ...s.timer, totalSeconds: total, secondsLeft, running: true } };
    }),
    pauseTimer: () => setState((s) => ({ ...s, timer: { ...s.timer, running: false } })),
    resetTimer: (seconds = 25 * 60, label = "time.session") =>
      setState((s) => ({ ...s, timer: { ...s.timer, running: false, secondsLeft: seconds, totalSeconds: seconds, label } })),
    setTimerSeconds: (seconds: number, label = "time.session") =>
      setState((s) => ({ ...s, timer: { ...s.timer, running: false, secondsLeft: seconds, totalSeconds: seconds, label } })),
    setSelectedDay: (day: number) => setState((s) => ({ ...s, selectedDay: day })),
    addChat: (role: "user" | "assistant", text: string) =>
      setState((s) => ({ ...s, chats: [...s.chats, { id: id(), role, text, at: new Date().toISOString() }] })),
    clearChats: () => setState((s) => ({ ...s, chats: [] })),
    dismissUpdate: (version: string) => setState((s) => ({ ...s, dismissedUpdate: version })),
  }), []);

  const resolvedTheme = useMemo(
    () => resolveTheme(state.themeMode, state.theme, systemDark),
    [state.themeMode, state.theme, systemDark],
  );
  const themeClass = `theme-root theme-${resolvedTheme} accent-${state.accent} motion-${state.menuMotion || 'flow-vertical'}`;
  const themeStyle = accentVars(state.accent, state.transparency, state.glassBlur, resolvedTheme);

  if (!state.profile) {
    return (
      <div className={themeClass} style={themeStyle}>
        <LiquidBackground accent={state.accent} />
        <OnboardingPage
          lang={state.language}
          themeMode={state.themeMode}
          accent={state.accent}
          onLanguageChange={api.setLanguage}
          onThemeModeChange={api.setThemeMode}
          onAccentChange={api.setAccent}
          onComplete={api.completeOnboarding}
        />
      </div>
    );
  }

  const page = (() => {
    switch (active) {
      case "dashboard":
        return <DashboardPage state={state} onNavigate={navigate} onSelectDay={api.setSelectedDay} />;
      case "tasks":
        return <TasksPage state={state} onAdd={api.addTask} onToggle={api.toggleTask} onDelete={api.deleteTask} />;
      case "time":
        return <TimePage state={state} onStart={api.startTimer} onPause={api.pauseTimer} onReset={api.resetTimer} />;
      case "notes":
        return (
          <NotesPage
            state={state}
            onAdd={api.addNote}
            onDelete={api.deleteNote}
            onTogglePin={api.togglePinNote}
            onUpdate={api.updateNote}
            onAddTodo={api.addTodoToNote}
            onToggleTodo={api.toggleTodo}
            onDeleteTodo={api.deleteTodo}
          />
        );
      case "sheets":
        return (
          <SheetsPage
            state={state}
            onAddRow={api.addSheetRow}
            onDeleteRow={api.deleteSheetRow}
            onAddBill={api.addBill}
            onToggleBillPaid={api.toggleBillPaid}
            onDeleteBill={api.deleteBill}
          />
        );
      case "finance":
        return <FinancePage state={state} onAdd={api.addTx} onDelete={api.deleteTx} />;
      case "ledger":
        return <LedgerPage state={state} onAdd={api.addLedgerEntry} onStatus={api.setLedgerStatus} onDelete={api.deleteLedger} onNet={api.contraSettle} />;
      case "settings":
        return (
          <SettingsPage
            state={state}
            onThemeModeChange={api.setThemeMode}
            onMenuMotionChange={api.setMenuMotion}
            onLanguageChange={api.setLanguage}
            onAccentChange={api.setAccent}
            onTransparencyChange={api.setTransparency}
            onGlassBlurChange={api.setGlassBlur}
            onUpdateProfile={api.updateProfile}
            onNavigate={navigate}
          />
        );
      case "avatar":
        return <AvatarPage state={state} onUpdateProfile={api.updateProfile} onNavigate={navigate} />;
      case "profile":
        return <ProfilePage state={state} onUpdateProfile={api.updateProfile} onNavigate={navigate} />;
      case "ai":
        return (
          <AiPage
            state={state}
            onAddChat={api.addChat}
            onClear={api.clearChats}
            onAddTask={api.addTask}
            onToggleTask={api.toggleTask}
            onDeleteTask={api.deleteTask}
            onAddNote={api.addNote}
            onDeleteNote={api.deleteNote}
            onAddTodo={api.addGlobalTodo}
            onRemoveTodo={api.removeTodoByText}
            onAddTx={api.addTx}
            onDeleteTx={api.deleteTx}
            onAddMemory={api.addMemory}
            onDeleteMemory={api.deleteMemory}
            onSetTimer={api.setTimerSeconds}
            onStartTimer={api.startTimer}
            onPauseTimer={api.pauseTimer}
            onResetTimer={api.resetTimer}
          />
        );
      default:
        return <DashboardPage state={state} onNavigate={navigate} onSelectDay={api.setSelectedDay} />;
    }
  })();

  const closeUpdate = () => {
    if (updateInfo) setState((s) => ({ ...s, dismissedUpdate: updateInfo.version }));
    setUpdateInfo(null);
  };

  return (
    <div className={themeClass} style={themeStyle}>
      <LiquidBackground accent={state.accent} />
      {chennaiSparkle && <div className="chennai-sparkle" aria-hidden="true" />}
      <div className={`splash-screen ${showSplash ? "" : "hide"}`} aria-hidden={!showSplash}>
        <div className="splash-art" aria-hidden="true">
          <span className="splash-orb splash-orb-a" />
          <span className="splash-orb splash-orb-b" />
          <span className="splash-ring splash-ring-a" />
          <span className="splash-ring splash-ring-b" />
        </div>
        <div className="splash-inner">
          <div className="splash-logo">
            <svg width="52" height="52" viewBox="0 0 64 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
              <path d="M22 44 L30 20 L34 20 L42 44" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M26.5 36 L37.5 36" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="32" cy="16.5" r="2.4" fill="#fff" opacity="0.95" />
            </svg>
          </div>
          <h1 className="splash-title">AkiToolkit</h1>
          <p className="splash-sub">Your calm space to get things done.</p>
          <div className="splash-bar"><span className="splash-bar-fill" /></div>
        </div>
      </div>
      <AppShell
        lang={state.language}
        active={active}
        onNavigate={navigate}
        onBack={goBack}
        canBack={history.length > 0}
        profileName={state.profile.name}
        profileHumation={state.profile.humation}
        themeMode={state.themeMode}
        onCycleThemeMode={api.cycleThemeMode}
      >
        <div key={active} className="page-transition">
          {page}
        </div>
      </AppShell>
      {updateInfo && state.dismissedUpdate !== updateInfo.version && (
        <UpdateModal
          lang={state.language}
          current={APP_VERSION}
          info={updateInfo}
          onLater={closeUpdate}
        />
      )}
    </div>
  );
}
