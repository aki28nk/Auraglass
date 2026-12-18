import { useMemo, useState } from "react";
import { AppShell, type NavKey } from "../components/shell/AppShell";
import { DashboardPage } from "../components/modules/DashboardPage";
import { TasksPage } from "../components/modules/TasksPage";
import { TimePage } from "../components/modules/TimePage";
import { NotesPage } from "../components/modules/NotesPage";
import { SheetsPage } from "../components/modules/SheetsPage";
import { FinancePage } from "../components/modules/FinancePage";
import { SettingsPage } from "../components/modules/SettingsPage";

export function App() {
  const [active, setActive] = useState<NavKey>("dashboard");
  const [theme, setTheme] = useState<"frosted-light" | "translucent-dark" | "amoled-glass" | "coloros-pastel">("frosted-light");

  const page = useMemo(() => {
    switch (active) {
      case "dashboard": return <DashboardPage onNavigate={setActive} />;
      case "tasks": return <TasksPage />;
      case "time": return <TimePage />;
      case "notes": return <NotesPage />;
      case "sheets": return <SheetsPage />;
      case "finance": return <FinancePage />;
      case "settings": return <SettingsPage theme={theme} onThemeChange={setTheme} />;
      default: return <DashboardPage onNavigate={setActive} />;
    }
  }, [active, theme]);

  return (
    <div className={`theme-root theme-${theme}`}>
      <div className="ambient ambient-a" />
      <div className="ambient ambient-b" />
      <AppShell active={active} onNavigate={setActive}>
        {page}
      </AppShell>
    </div>
  );
}
