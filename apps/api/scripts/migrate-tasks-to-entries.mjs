import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const dryRun = process.argv.includes("--dry-run");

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

function mapTaskToEntry(id, data, userId) {
  const rawType = data.type ?? data.entryType;
  const type = rawType === "note" || rawType === "event" ? rawType : "task";
  const now = new Date().toISOString();
  const createdAt = typeof data.createdAt === "string" ? data.createdAt : now;
  const updatedAt = typeof data.updatedAt === "string" ? data.updatedAt : createdAt;
  const note =
    typeof data.note === "string"
      ? data.note
      : typeof data.notes === "string"
        ? data.notes
        : typeof data.why === "string"
          ? data.why
          : typeof data.details === "string"
            ? data.details
            : null;

  const base = {
    id,
    userId: typeof data.userId === "string" ? data.userId : userId,
    type,
    title: String(data.title ?? ""),
    folder: typeof data.folder === "string" ? data.folder : "Inbox",
    note,
    url: typeof data.url === "string" ? data.url : null,
    tags: Array.isArray(data.tags) ? data.tags.filter((t) => typeof t === "string") : [],
    flagged: Boolean(data.flagged),
    parentId: typeof data.parentId === "string" ? data.parentId : null,
    owner: typeof data.owner === "string" ? data.owner : null,
    source: typeof data.source === "string" ? data.source : null,
    createdAt,
    updatedAt,
  };

  const alarms = Array.isArray(data.alarms) ? data.alarms : [];
  const recurrenceRule =
    data.recurrenceRule && typeof data.recurrenceRule === "object" ? data.recurrenceRule : null;

  if (type === "note") return base;

  if (type === "event") {
    return {
      ...base,
      startDate: typeof data.startDate === "string" ? data.startDate : createdAt,
      endDate: typeof data.endDate === "string" ? data.endDate : null,
      allDay: Boolean(data.allDay),
      location: typeof data.location === "string" ? data.location : null,
      alarms,
      recurrenceRule,
    };
  }

  return {
    ...base,
    priority: typeof data.priority === "string" ? data.priority : "P2",
    status: data.status === "done" || data.status === "dropped" ? data.status : "open",
    due: typeof data.due === "string" ? data.due : null,
    startDate: typeof data.startDate === "string" ? data.startDate : null,
    alarms,
    recurrenceRule,
    weight: typeof data.weight === "number" ? data.weight : 0,
    skipped: typeof data.skipped === "string" ? data.skipped : null,
    moved: typeof data.moved === "number" ? data.moved : 0,
    migratedFrom: typeof data.migratedFrom === "string" ? data.migratedFrom : null,
    completedAt: typeof data.completedAt === "string" ? data.completedAt : null,
    dropped: typeof data.dropped === "string" ? data.dropped : null,
  };
}

async function main() {
  const app = initFirebase();
  const db = getFirestore(app);
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  if (!ownerEmail) throw new Error("OWNER_EMAIL is not set");

  const authUser = await getAuth(app).getUserByEmail(ownerEmail);
  const uid = authUser.uid;
  console.log(`Resolved owner uid (${dryRun ? "DRY RUN" : "LIVE"}): ${uid}`);

  const userRef = db.collection("users").doc(uid);
  const userSnap = await userRef.get();
  if (!userSnap.exists) {
    const username = ownerEmail.split("@")[0].replace(/[^a-z0-9._-]/gi, "") || "owner";
    const now = new Date().toISOString();
    if (!dryRun) {
      await userRef.set({
        id: uid,
        email: ownerEmail,
        username,
        name: authUser.displayName || username,
        createdAt: now,
        updatedAt: now,
      });
    }
    console.log(`User doc: created ${uid} (@${username})`);
  } else {
    console.log(`User doc: exists`);
  }

  const tasksSnap = await db.collection("tasks").get();
  let migratedEntries = 0;
  let skippedEntries = 0;
  for (const doc of tasksSnap.docs) {
    const targetRef = db.collection("entries").doc(doc.id);
    const existing = await targetRef.get();
    if (existing.exists) {
      skippedEntries += 1;
      continue;
    }
    const entry = mapTaskToEntry(doc.id, doc.data(), uid);
    if (!dryRun) await targetRef.set(entry);
    migratedEntries += 1;
  }
  console.log(
    `Tasks -> entries: total=${tasksSnap.size}, migrated=${migratedEntries}, skipped_existing=${skippedEntries}`,
  );

  const taskDocsSnap = await db.collection("task_docs").get();
  let migratedSettings = 0;
  let migratedReviews = 0;
  for (const doc of taskDocsSnap.docs) {
    const data = doc.data();
    if (doc.id === "app_settings") {
      const settingsRef = db.collection("app_settings").doc(uid);
      const existing = await settingsRef.get();
      if (!existing.exists) {
        const next = { ...data, userId: uid };
        delete next.portsRefreshSec;
        if (!dryRun) await settingsRef.set(next);
        migratedSettings += 1;
      }
    } else if (doc.id === "reviews") {
      const items = Array.isArray(data.items)
        ? data.items
        : Object.values(data).filter((v) => v && typeof v === "object" && "week" in v);
      for (const item of items) {
        const week = String(item.week ?? "");
        if (!week) continue;
        const reviewId = `${uid}_${week}`;
        const reviewRef = db.collection("reviews").doc(reviewId);
        const existing = await reviewRef.get();
        if (!existing.exists) {
          if (!dryRun) {
            await reviewRef.set({
              id: reviewId,
              userId: uid,
              week,
              savedAt: String(item.savedAt ?? new Date().toISOString().slice(0, 10)),
              wentWell: String(item.wentWell ?? ""),
              wentWrong: String(item.wentWrong ?? ""),
              toImprove: String(item.toImprove ?? ""),
              linkedEntries: Array.isArray(item.linkedEntries)
                ? item.linkedEntries
                : Array.isArray(item.linkedTasks)
                  ? item.linkedTasks
                  : [],
            });
          }
          migratedReviews += 1;
        }
      }
    }
  }
  console.log(
    `task_docs (${taskDocsSnap.size} docs) -> app_settings=${migratedSettings}, reviews=${migratedReviews}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
