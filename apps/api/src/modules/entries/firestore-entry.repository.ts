import { Injectable } from "@nestjs/common";
import type {
  CreateEntryInput,
  EntryEntity,
  EntryPriority,
  EntryStatus,
  EntryType,
  TaskAlarm,
  PastDue,
  TaskRecurrenceRule,
  UpdateEntryInput,
} from "@super-os/contracts";
import { FirebaseService } from "../../database/firebase/firebase.service";
import { FirestoreBaseRepository } from "../../database/firebase/firestore-base.repository";
import type { EntryRepository } from "./entry.repository";

@Injectable()
export class FirestoreEntryRepository
  extends FirestoreBaseRepository<
    EntryEntity,
    CreateEntryInput & Record<string, unknown>,
    UpdateEntryInput & Record<string, unknown>
  >
  implements EntryRepository
{
  protected readonly collectionName = "entries";

  constructor(firebase: FirebaseService) {
    super(firebase.firestore);
  }

  protected toEntity(id: string, data: Record<string, unknown>): EntryEntity {
    const type: EntryType = data.type === "note" || data.type === "event" ? data.type : "task";
    const createdAt = String(data.createdAt ?? new Date().toISOString());
    const updatedAt = String(data.updatedAt ?? createdAt);

    const base = {
      id,
      userId: String(data.userId ?? "owner"),
      type,
      title: String(data.title ?? ""),
      folder: typeof data.folder === "string" ? data.folder : "Inbox",
      note: typeof data.note === "string" ? data.note : null,
      url: typeof data.url === "string" ? data.url : null,
      tags: Array.isArray(data.tags)
        ? data.tags.filter((t): t is string => typeof t === "string")
        : [],
      flagged: Boolean(data.flagged),
      parentId: typeof data.parentId === "string" ? data.parentId : null,
      owner: typeof data.owner === "string" ? data.owner : null,
      source: typeof data.source === "string" ? data.source : null,
      createdAt,
      updatedAt,
    };

    const alarms = Array.isArray(data.alarms) ? (data.alarms as TaskAlarm[]) : [];
    const recurrenceRule =
      data.recurrenceRule && typeof data.recurrenceRule === "object"
        ? (data.recurrenceRule as TaskRecurrenceRule)
        : null;

    if (type === "note") {
      return { ...base, type: "note" };
    }

    if (type === "event") {
      return {
        ...base,
        type: "event",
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
      type: "task",
      folder: String(data.folder ?? "Inbox"),
      priority: (data.priority as EntryPriority) ?? "P2",
      status: (data.status as EntryStatus) ?? "open",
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
      pastDues: Array.isArray(data.pastDues) ? (data.pastDues as PastDue[]) : [],
    };
  }

  override async create(input: CreateEntryInput): Promise<EntryEntity> {
    const type: EntryType = input.type ?? "task";
    const now = new Date().toISOString();
    const payload: Record<string, unknown> = {
      ...input,
      userId: input.userId ?? "owner",
      type,
      folder: input.folder ?? "Inbox",
      note: input.note ?? null,
      url: input.url ?? null,
      flagged: Boolean(input.flagged),
      tags: input.tags ?? [],
      parentId: input.parentId ?? null,
      owner: input.owner ?? null,
      source: input.source ?? null,
    };

    if (type === "task") {
      payload.priority = input.priority ?? "P2";
      payload.status = input.status ?? "open";
      payload.due = input.due ?? null;
      payload.startDate = input.startDate ?? null;
      payload.alarms = input.alarms ?? [];
      payload.recurrenceRule = input.recurrenceRule ?? null;
      payload.weight = input.weight ?? 0;
      payload.skipped = null;
      payload.moved = 0;
      payload.migratedFrom = input.migratedFrom ?? null;
      payload.completedAt = null;
      payload.dropped = null;
    } else if (type === "event") {
      payload.startDate = input.startDate ?? now;
      payload.endDate = input.endDate ?? null;
      payload.allDay = Boolean(input.allDay);
      payload.location = input.location ?? null;
      payload.alarms = input.alarms ?? [];
      payload.recurrenceRule = input.recurrenceRule ?? null;
    }

    if (input.id) {
      const ref = this.collection.doc(input.id);
      const snap = await ref.get();
      if (snap.exists) {
        return this.toEntity(snap.id, snap.data() as Record<string, unknown>);
      }
      const data = { ...payload, createdAt: now, updatedAt: now };
      await ref.set(data);
      return this.toEntity(input.id, data);
    }

    return super.create(payload as CreateEntryInput & Record<string, unknown>);
  }

  async findAllByUser(userId: string): Promise<EntryEntity[]> {
    const snapshot = await this.collection.where("userId", "==", userId).get();
    return snapshot.docs.map((doc) => this.toEntity(doc.id, doc.data() as Record<string, unknown>));
  }

  async findByFolder(userId: string, folder: string): Promise<EntryEntity[]> {
    const snapshot = await this.collection
      .where("userId", "==", userId)
      .where("folder", "==", folder)
      .get();
    return snapshot.docs.map((doc) => this.toEntity(doc.id, doc.data() as Record<string, unknown>));
  }
}
