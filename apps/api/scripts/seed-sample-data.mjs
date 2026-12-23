import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function initFirebase() {
  if (getApps().length > 0) return getApps()[0];
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (projectId && clientEmail && privateKey && !privateKey.includes("REPLACE_ME")) {
    return initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
      projectId,
    });
  }
  return initializeApp({ credential: applicationDefault(), projectId });
}

function isoDaysOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function isoTimestampDaysAgo(days) {
  return new Date(Date.now() - days * 86400_000).toISOString();
}

async function main() {
  const app = initFirebase();
  const db = getFirestore(app);
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  if (!ownerEmail) throw new Error("OWNER_EMAIL is not set");

  const authUser = await getAuth(app).getUserByEmail(ownerEmail);
  const uid = authUser.uid;
  const userSnap = await db.collection("users").doc(uid).get();
  const username =
    userSnap.exists && typeof userSnap.data()?.username === "string"
      ? userSnap.data().username
      : ownerEmail.split("@")[0];

  const now = new Date().toISOString();
  const today = isoDaysOffset(0);
  const yesterday = isoDaysOffset(-1);
  const threeDaysAgo = isoDaysOffset(-3);
  const fiveDaysAgo = isoDaysOffset(-5);
  const tomorrow = isoDaysOffset(1);
  const inThreeDays = isoDaysOffset(3);
  const inTenDays = isoDaysOffset(10);

  const entries = [
    // Today & urgent tasks
    {
      id: "seed-task-deploy-prod",
      type: "task",
      title: "Verify production build & SSL cert renewal",
      folder: "Today",
      priority: "P0",
      status: "open",
      due: today,
      flagged: true,
      tags: ["ops", "code"],
      owner: username,
      note: "Check Hostinger cert expiry and run smoke check after deploy.",
      weight: 2,
      moved: 0,
      createdAt: isoTimestampDaysAgo(2),
    },
    {
      id: "seed-task-client-proposal",
      type: "task",
      title: "Send revised scope & timeline to Acme Studio",
      folder: "Today",
      priority: "P1",
      status: "open",
      due: today,
      flagged: true,
      tags: ["calls", "client"],
      owner: username,
      note: "Keep phase 1 focused on landing page + audit fixes.",
      weight: 1,
      moved: 1,
      migratedFrom: "Inbox",
      createdAt: isoTimestampDaysAgo(3),
    },
    // Problematic: overdue tasks
    {
      id: "seed-task-overdue-invoice",
      type: "task",
      title: "Follow up on overdue November retainer invoice",
      folder: "Today",
      priority: "P0",
      status: "open",
      due: fiveDaysAgo,
      flagged: true,
      tags: ["admin", "finance"],
      owner: username,
      note: "Reminder email drafted; check bank feed before resending.",
      weight: 3,
      moved: 2,
      migratedFrom: "Waiting",
      createdAt: isoTimestampDaysAgo(16),
    },
    {
      id: "seed-task-overdue-bug",
      type: "task",
      title: "Fix mobile Safari sticky header overlap on /reviews",
      folder: "Next",
      priority: "P1",
      status: "open",
      due: threeDaysAgo,
      flagged: false,
      tags: ["code", "design"],
      owner: username,
      note: "Reproduces on iOS 18 viewport height change.",
      weight: 2,
      moved: 1,
      createdAt: isoTimestampDaysAgo(7),
    },
    {
      id: "seed-task-overdue-backup",
      type: "task",
      title: "Test Firestore export & restore drill",
      folder: "Next",
      priority: "P2",
      status: "open",
      due: yesterday,
      flagged: false,
      tags: ["ops"],
      owner: username,
      moved: 0,
      createdAt: isoTimestampDaysAgo(5),
    },
    // Problematic: stuck (moved >= 3) & stale tasks
    {
      id: "seed-task-stuck-migration",
      type: "task",
      title: "Refactor legacy webhook retry queue",
      folder: "Next",
      priority: "P1",
      status: "open",
      due: null,
      flagged: false,
      tags: ["code"],
      owner: username,
      note: "Keeps slipping because integration tests need local emulator.",
      weight: 3,
      moved: 4,
      migratedFrom: "Today",
      createdAt: isoTimestampDaysAgo(21),
    },
    {
      id: "seed-task-stuck-tax",
      type: "task",
      title: "Reconcile Q4 receipts & cloud hosting invoices",
      folder: "Inbox",
      priority: "P2",
      status: "open",
      due: null,
      flagged: false,
      tags: ["admin"],
      owner: username,
      moved: 3,
      migratedFrom: "Today",
      createdAt: isoTimestampDaysAgo(19),
    },
    // Inbox captures
    {
      id: "seed-task-inbox-1",
      type: "task",
      title: "Draft case study outline for example.com portfolio",
      folder: "Inbox",
      priority: "P2",
      status: "open",
      tags: ["writing"],
      owner: username,
      createdAt: isoTimestampDaysAgo(1),
    },
    {
      id: "seed-task-inbox-2",
      type: "task",
      title: "Evaluate Playwright trace viewer for CI failures",
      folder: "Inbox",
      priority: "P3",
      status: "open",
      tags: ["code"],
      owner: username,
      createdAt: isoTimestampDaysAgo(2),
    },
    // Scheduled & Waiting & Someday
    {
      id: "seed-task-sched-tomorrow",
      type: "task",
      title: "Prep weekly review metrics & review stuck items",
      folder: "Scheduled",
      priority: "P1",
      status: "open",
      due: tomorrow,
      tags: ["admin"],
      owner: username,
      createdAt: isoTimestampDaysAgo(1),
    },
    {
      id: "seed-task-sched-week",
      type: "task",
      title: "Renew domain & check SPF/DKIM records",
      folder: "Scheduled",
      priority: "P2",
      status: "open",
      due: inThreeDays,
      tags: ["ops"],
      owner: username,
      createdAt: isoTimestampDaysAgo(4),
    },
    {
      id: "seed-task-sched-later",
      type: "task",
      title: "Audit Q1 SaaS subscriptions",
      folder: "Scheduled",
      priority: "P3",
      status: "open",
      due: inTenDays,
      tags: ["admin"],
      owner: username,
      createdAt: isoTimestampDaysAgo(6),
    },
    {
      id: "seed-task-waiting-1",
      type: "task",
      title: "Waiting on client brand assets & copy deck",
      folder: "Waiting",
      priority: "P2",
      status: "open",
      tags: ["client"],
      owner: username,
      note: "Pinged Sarah on Tuesday; follow up Friday if still missing.",
      moved: 1,
      migratedFrom: "Next",
      createdAt: isoTimestampDaysAgo(8),
    },
    {
      id: "seed-task-someday-1",
      type: "task",
      title: "Build keyboard shortcut cheat-sheet overlay",
      folder: "Someday",
      priority: "P4",
      status: "open",
      tags: ["code", "design"],
      owner: username,
      createdAt: isoTimestampDaysAgo(14),
    },
    // Done & Dropped
    {
      id: "seed-task-done-1",
      type: "task",
      title: "Move Collections into header nav & accordion view",
      folder: "Today",
      priority: "P1",
      status: "done",
      due: today,
      tags: ["code", "design"],
      owner: username,
      completedAt: now,
      createdAt: isoTimestampDaysAgo(1),
    },
    {
      id: "seed-task-dropped-1",
      type: "task",
      title: "Build custom markdown table parser for exports",
      folder: "Next",
      priority: "P3",
      status: "dropped",
      tags: ["code"],
      owner: username,
      dropped: yesterday,
      note: "Not needed; JSON + CSV export covers it.",
      createdAt: isoTimestampDaysAgo(12),
    },
    // Child notes on tasks
    {
      id: "seed-note-child-1",
      type: "note",
      title: "Staging build passed; waiting on DNS TTL before final check.",
      folder: "Today",
      parentId: "seed-task-deploy-prod",
      tags: ["ops"],
      owner: username,
      createdAt: isoTimestampDaysAgo(1),
    },
    {
      id: "seed-note-child-2",
      type: "note",
      title: "Tried reproducing locally — needs Docker Firestore emulator running on :8080.",
      folder: "Next",
      parentId: "seed-task-stuck-migration",
      tags: ["code"],
      owner: username,
      createdAt: isoTimestampDaysAgo(10),
    },
    {
      id: "seed-note-child-3",
      type: "note",
      title: "Split this into two smaller PRs: retry backoff first, dead-letter UI second.",
      folder: "Next",
      parentId: "seed-task-stuck-migration",
      tags: ["code"],
      owner: username,
      createdAt: isoTimestampDaysAgo(4),
    },
    {
      id: "seed-note-child-4",
      type: "note",
      title: "Invoice #1042 sent Dec 10; net-7 terms expired Dec 17.",
      folder: "Today",
      parentId: "seed-task-overdue-invoice",
      tags: ["finance"],
      owner: username,
      createdAt: isoTimestampDaysAgo(5),
    },
    // Standalone notes
    {
      id: "seed-note-standalone-1",
      type: "note",
      title: "Architecture note: keep collection filters pure & client-evaluated",
      folder: "Collections",
      tags: ["code"],
      owner: username,
      note: "Avoids composite Firestore index explosions as filter rules grow.",
      createdAt: isoTimestampDaysAgo(3),
    },
    {
      id: "seed-note-standalone-2",
      type: "note",
      title: "Client call takeaways: prioritize speed & mobile layout over animations",
      folder: "Inbox",
      tags: ["client", "design"],
      owner: username,
      createdAt: isoTimestampDaysAgo(2),
    },
    // Event
    {
      id: "seed-event-sync",
      type: "event",
      title: "Acme Studio design & scope review",
      folder: "Scheduled",
      startDate: `${tomorrow}T10:00:00+08:00`,
      endDate: `${tomorrow}T10:45:00+08:00`,
      allDay: false,
      location: "Google Meet",
      tags: ["calls", "client"],
      owner: username,
      createdAt: isoTimestampDaysAgo(2),
    },
  ];

  const collections = [
    {
      id: "seed-col-overdue",
      title: "Overdue & Urgent",
      note: "Open P0/P1 tasks that are past their due date.",
      filterRules: {
        type: ["task"],
        status: ["open"],
        priority: ["P0", "P1"],
        dueWindow: "overdue",
      },
      entryIds: [],
    },
    {
      id: "seed-col-flagged",
      title: "Flagged Focus",
      note: "High-signal flagged items across all folders.",
      filterRules: {
        status: ["open"],
        flagged: true,
      },
      entryIds: [],
    },
    {
      id: "seed-col-stuck",
      title: "Stuck & Needs Triage",
      note: "Pinned stuck tasks plus unclarified Inbox & Waiting items.",
      filterRules: {
        type: ["task"],
        status: ["open"],
        folder: ["Inbox", "Waiting"],
      },
      entryIds: ["seed-task-stuck-migration", "seed-task-overdue-invoice"],
    },
    {
      id: "seed-col-code",
      title: "Engineering (@code)",
      note: "All open engineering tasks and technical notes.",
      filterRules: {
        status: ["open"],
        tags: ["code"],
      },
      entryIds: [],
    },
    {
      id: "seed-col-week",
      title: "Due This Week",
      note: "Tasks due within the next 7 days.",
      filterRules: {
        type: ["task"],
        status: ["open"],
        dueWindow: "week",
      },
      entryIds: [],
    },
  ];

  const batch = db.batch();

  for (const item of entries) {
    const ref = db.collection("entries").doc(item.id);
    const createdAt = item.createdAt ?? now;
    const base = {
      id: item.id,
      userId: uid,
      type: item.type,
      title: item.title,
      folder: item.folder ?? "Inbox",
      note: item.note ?? null,
      url: null,
      tags: item.tags ?? [],
      flagged: Boolean(item.flagged),
      parentId: item.parentId ?? null,
      owner: item.owner ?? username,
      source: "seed",
      createdAt,
      updatedAt: now,
    };

    const doc =
      item.type === "note"
        ? base
        : item.type === "event"
          ? {
              ...base,
              startDate: item.startDate,
              endDate: item.endDate ?? null,
              allDay: Boolean(item.allDay),
              location: item.location ?? null,
              alarms: [],
              recurrenceRule: null,
            }
          : {
              ...base,
              priority: item.priority ?? "P2",
              status: item.status ?? "open",
              due: item.due ?? null,
              startDate: null,
              alarms: [],
              recurrenceRule: null,
              weight: item.weight ?? 0,
              skipped: null,
              moved: item.moved ?? 0,
              migratedFrom: item.migratedFrom ?? null,
              completedAt: item.completedAt ?? null,
              dropped: item.dropped ?? null,
            };

    batch.set(ref, doc, { merge: true });
  }

  for (const col of collections) {
    const ref = db.collection("collections").doc(col.id);
    batch.set(
      ref,
      {
        id: col.id,
        userId: uid,
        title: col.title,
        note: col.note ?? null,
        filterRules: col.filterRules ?? null,
        entryIds: col.entryIds ?? [],
        createdAt: now,
        updatedAt: now,
      },
      { merge: true },
    );
  }

  await batch.commit();
  console.log(`Seeded ${entries.length} entries and ${collections.length} collections for ${uid}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
