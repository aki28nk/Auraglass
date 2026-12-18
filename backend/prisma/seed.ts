import { PrismaClient, TaskPriority, TaskStatus, TransactionType, AccountType, ColumnType, SheetViewKind, PomodoroPhase } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = "demo@auraglass.app";
  const user = await prisma.user.upsert({
    where: { email },
    update: { name: "Demo User" },
    create: { email, name: "Demo User", passwordHash: "demo-only-not-for-production" }
  });

  await prisma.userSettings.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      themePreset: "frosted-light",
      accentColor: "#7C8CFF",
      blurIntensity: 24,
      cardOpacity: 72,
      borderGlow: 35,
      curvature: "extra-curvy",
      density: "balanced",
      defaultPage: "dashboard",
      currencyCode: "USD",
      locale: "en-US",
      aiModulePermissions: { tasks: true, notes: true, sheets: true, finance: true, time: true }
    }
  });

  const inbox = await prisma.taskList.upsert({
    where: { id: "seed-list-inbox" },
    update: {},
    create: { id: "seed-list-inbox", userId: user.id, name: "Inbox", color: "#8EA2FF", icon: "inbox" }
  });

  await prisma.task.createMany({
    data: [
      { id: "seed-task-1", userId: user.id, listId: inbox.id, title: "Pay electricity bill", priority: TaskPriority.HIGH, status: TaskStatus.TODO, dueAt: new Date(), tags: ["finance", "home"], recurrenceRule: "FREQ=MONTHLY;BYMONTHDAY=5" },
      { id: "seed-task-2", userId: user.id, listId: inbox.id, title: "Deep work: AuraGlass planning", priority: TaskPriority.MEDIUM, status: TaskStatus.IN_PROGRESS, tags: ["focus"], estimatedMinutes: 50 },
      { id: "seed-task-3", userId: user.id, listId: inbox.id, title: "Buy groceries", priority: TaskPriority.LOW, status: TaskStatus.TODO, tags: ["errands"] }
    ],
    skipDuplicates: true
  });

  await prisma.habit.createMany({
    data: [
      { id: "seed-habit-1", userId: user.id, name: "Drink water", scheduleRule: "FREQ=DAILY", streakCount: 4, color: "#7DD3FC" },
      { id: "seed-habit-2", userId: user.id, name: "Read 20 minutes", scheduleRule: "FREQ=DAILY", streakCount: 2, color: "#C4B5FD" }
    ],
    skipDuplicates: true
  });

  const notebook = await prisma.notebook.upsert({
    where: { id: "seed-notebook-1" },
    update: {},
    create: { id: "seed-notebook-1", userId: user.id, name: "Personal", color: "#A7F3D0" }
  });

  await prisma.note.upsert({
    where: { id: "seed-note-1" },
    update: {},
    create: {
      id: "seed-note-1",
      userId: user.id,
      notebookId: notebook.id,
      title: "AuraGlass Ideas",
      plainText: "Build a calm liquid-glass workspace. Link to [[Budget Planner]].",
      contentJson: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Build a calm liquid-glass workspace. Link to [[Budget Planner]]." }] }] },
      tags: ["product", "design"],
      isPinned: true
    }
  });

  const workbook = await prisma.workbook.upsert({
    where: { id: "seed-workbook-1" },
    update: {},
    create: { id: "seed-workbook-1", userId: user.id, name: "Life Planner" }
  });
  const sheet = await prisma.sheet.upsert({
    where: { id: "seed-sheet-1" },
    update: {},
    create: { id: "seed-sheet-1", userId: user.id, workbookId: workbook.id, name: "Monthly Budget", frozenRows: 1 }
  });

  const columns = [
    { id: "seed-col-1", name: "Category", type: ColumnType.TEXT, order: 0, width: 180 },
    { id: "seed-col-2", name: "Planned", type: ColumnType.CURRENCY, order: 1, width: 140 },
    { id: "seed-col-3", name: "Actual", type: ColumnType.CURRENCY, order: 2, width: 140 },
    { id: "seed-col-4", name: "Done", type: ColumnType.CHECKBOX, order: 3, width: 100 }
  ];
  for (const c of columns) {
    await prisma.sheetColumn.upsert({
      where: { id: c.id },
      update: {},
      create: { id: c.id, sheetId: sheet.id, name: c.name, type: c.type, order: c.order, width: c.width, config: {} }
    });
  }
  const row = await prisma.sheetRow.upsert({ where: { id: "seed-row-1" }, update: {}, create: { id: "seed-row-1", sheetId: sheet.id, order: 0 } });
  const cellData = [
    { id: "seed-cell-1", rowId: row.id, columnId: "seed-col-1", value: "Food", displayValue: "Food" },
    { id: "seed-cell-2", rowId: row.id, columnId: "seed-col-2", value: 30000, displayValue: "$300.00" },
    { id: "seed-cell-3", rowId: row.id, columnId: "seed-col-3", value: 24000, displayValue: "$240.00" },
    { id: "seed-cell-4", rowId: row.id, columnId: "seed-col-4", value: false, displayValue: "false" }
  ];
  for (const cell of cellData) {
    await prisma.sheetCell.upsert({ where: { id: cell.id }, update: {}, create: cell as any });
  }
  await prisma.sheetView.upsert({
    where: { id: "seed-view-1" },
    update: {},
    create: { id: "seed-view-1", sheetId: sheet.id, name: "Table", kind: SheetViewKind.TABLE, config: {} }
  });

  const cash = await prisma.account.upsert({
    where: { id: "seed-acct-cash" },
    update: {},
    create: { id: "seed-acct-cash", userId: user.id, name: "Cash", type: AccountType.CASH, currencyCode: "USD", openingBalanceMinor: 50000, currentBalanceMinor: 47600 }
  });
  const bank = await prisma.account.upsert({
    where: { id: "seed-acct-bank" },
    update: {},
    create: { id: "seed-acct-bank", userId: user.id, name: "Bank", type: AccountType.BANK, currencyCode: "USD", openingBalanceMinor: 200000, currentBalanceMinor: 200000 }
  });
  const food = await prisma.category.upsert({
    where: { id: "seed-cat-food" },
    update: {},
    create: { id: "seed-cat-food", userId: user.id, name: "Food", kind: "expense", color: "#FCA5A5", icon: "utensils" }
  });
  await prisma.category.upsert({
    where: { id: "seed-cat-salary" },
    update: {},
    create: { id: "seed-cat-salary", userId: user.id, name: "Salary", kind: "income", color: "#86EFAC", icon: "wallet" }
  });

  await prisma.transaction.createMany({
    data: [
      { id: "seed-tx-1", userId: user.id, type: TransactionType.EXPENSE, accountId: cash.id, categoryId: food.id, amountMinor: 2400, currencyCode: "USD", occurredAt: new Date(), merchant: "Cafe", note: "Lunch" , tags: ["food"] },
      { id: "seed-tx-2", userId: user.id, type: TransactionType.INCOME, accountId: bank.id, amountMinor: 150000, currencyCode: "USD", occurredAt: new Date(), merchant: "Acme Inc", note: "Salary", tags: ["income"] }
    ],
    skipDuplicates: true
  });

  await prisma.budget.upsert({
    where: { id: "seed-budget-1" },
    update: {},
    create: { id: "seed-budget-1", userId: user.id, categoryId: food.id, month: new Date().toISOString().slice(0,7), limitMinor: 30000, spentMinor: 2400, currencyCode: "USD" }
  });

  await prisma.timerPreset.createMany({
    data: [
      { id: "seed-preset-1", userId: user.id, name: "Tea", kind: "timer", durationMs: 3 * 60 * 1000 },
      { id: "seed-preset-2", userId: user.id, name: "Deep Work", kind: "pomodoro_focus", durationMs: 50 * 60 * 1000 }
    ],
    skipDuplicates: true
  });

  await prisma.pomodoroSession.create({
    data: { id: "seed-pomo-1", userId: user.id, taskId: "seed-task-2", phase: PomodoroPhase.FOCUS, startedAt: new Date(Date.now() - 25*60*1000), endedAt: new Date(), plannedDurationMs: 25*60*1000, actualDurationMs: 25*60*1000, completed: true }
  }).catch(() => {});

  console.log("Seeded AuraGlass demo data for", email);
}

main().finally(async () => { await prisma.$disconnect(); });
