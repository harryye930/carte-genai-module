/* Server only. Where the class's data is kept: Firestore when it is set up, otherwise this server's memory.

   Firestore is used only from this server, with the Admin SDK; its security rules (firestore.rules) give
   browsers no access. It is set up when FIREBASE_SERVICE_ACCOUNT (a service account's JSON key, for
   hosting) or FIREBASE_PROJECT_ID (with Google's application default credentials, for a laptop) is set.
   FIREBASE_DATABASE_ID names the database, if it is not "(default)".

   Memory holds on one machine and is lost when the server restarts: fine for trying things, not for a class.

   What is kept, in Firestore's terms:
     meta/active                       { classId }: the class students are in now
     classes/{classId}                 its name, which steps are open, and its AI settings
     classes/{classId}/students/{key}  one student: UTORid (or null), the step they are on, their answers,
                                       when they were last seen, and their AI calls and tokens
     classes/{classId}/calls/{auto}    one call to Claude: who, what was sent, what came back, the tokens */
import type { Firestore } from "firebase-admin/firestore";
import { Failure } from "./claude";
import type { ScreenKey } from "./flow";
import type { Answers, Parts } from "./state";

export type ClassSettings = {
  open: ScreenKey[]; // the steps students may open
  ai: boolean; // live replies from Claude in Ask
  perStudent: number; // calls to Claude one student may make in this class
  tokensPerStudent: number; // tokens one student may use in the session, input and output together
};
export type ClassInfo = ClassSettings & { id: string; name: string; createdAt: number };

export type Student = { key: string; utorid: string | null };
export type StudentRecord = Student & {
  step: number;
  answers: Answers;
  lastSeen: number;
  calls: number;
  tokensIn: number;
  tokensOut: number;
};

export type Usage = { input: number; output: number };
export type CallRecord = {
  kind: "reply" | "check";
  prompt: string;
  reply?: string;
  parts?: Parts;
  notes?: Partial<Record<keyof Parts, string>>; // what the check said about each part
  tip?: string; // the one-line tip of checks made before each part had its own note
  gaveCode?: boolean;
  asked?: boolean;
  outcome: string; // "ok", or the failure code
  tokensIn: number;
  tokensOut: number;
};

export interface Store {
  kind: "firestore" | "memory";
  activeClass(): Promise<ClassInfo | null>;
  startClass(name: string, settings: ClassSettings): Promise<ClassInfo>;
  /* The active session, or a new one if there is none, in one step: two servers asking at the same moment
     get the same session, not one each. */
  activeOrStart(name: string, settings: ClassSettings): Promise<ClassInfo>;
  updateClass(id: string, patch: Partial<ClassSettings>): Promise<void>;
  saveProgress(classId: string, student: Student, step: number, answers?: Answers): Promise<void>;
  /* The students whose record changed after `since` (milliseconds), or all of them when since is 0. */
  students(classId: string, since: number): Promise<StudentRecord[]>;
  /* Counts one call against the student, or throws when they have used up their calls or their tokens. */
  takeCall(classId: string, student: Student, caps: { calls: number; tokens: number }): Promise<void>;
  /* Adds a call's tokens to the student, and keeps the call itself when `call` is given. */
  recordCall(classId: string, student: Student, usage: Usage, call: CallRecord | null): Promise<void>;
  calls(classId: string): Promise<(CallRecord & Student & { at: number })[]>;
}

function newClassId(): string {
  return new Date().toISOString().slice(0, 10) + "-" + Math.random().toString(36).slice(2, 6);
}

function blankStudent(student: Student): StudentRecord {
  return { ...student, step: 0, answers: {}, lastSeen: 0, calls: 0, tokensIn: 0, tokensOut: 0 };
}

/* ---------- memory ---------- */

type MemoryClass = { info: ClassInfo; students: Map<string, StudentRecord>; calls: (CallRecord & Student & { at: number })[] };

function memoryStore(): Store {
  const holder = globalThis as unknown as { __aroMemory?: { active: string | null; classes: Map<string, MemoryClass> } };
  const data = (holder.__aroMemory ||= { active: null, classes: new Map() });
  const cls = (id: string): MemoryClass => {
    let found = data.classes.get(id);
    if (!found) {
      found = { info: { id, name: id, createdAt: Date.now(), open: [], ai: true, perStudent: 0, tokensPerStudent: 0 }, students: new Map(), calls: [] };
      data.classes.set(id, found);
    }
    return found;
  };
  const student = (classId: string, who: Student): StudentRecord => {
    const students = cls(classId).students;
    if (!students.has(who.key)) students.set(who.key, blankStudent(who));
    return students.get(who.key)!;
  };
  return {
    kind: "memory",
    async activeClass() { return data.active ? { ...cls(data.active).info } : null; },
    async startClass(name, settings) {
      const info: ClassInfo = { id: newClassId(), name, createdAt: Date.now(), ...settings };
      data.classes.set(info.id, { info, students: new Map(), calls: [] });
      data.active = info.id;
      return { ...info };
    },
    async activeOrStart(name, settings) {
      return (await this.activeClass()) || this.startClass(name, settings);
    },
    async updateClass(id, patch) { Object.assign(cls(id).info, patch); },
    async saveProgress(classId, who, step, answers) {
      const record = student(classId, who);
      Object.assign(record, { utorid: who.utorid, step, lastSeen: Date.now() }, answers ? { answers } : {});
    },
    async students(classId, since) {
      return [...cls(classId).students.values()].filter((record) => record.lastSeen > since).map((record) => structuredClone(record));
    },
    async takeCall(classId, who, caps) {
      const record = student(classId, who);
      if (record.calls >= caps.calls || record.tokensIn + record.tokensOut >= caps.tokens) throw new Failure(429, "student_limit");
      record.calls += 1;
      record.lastSeen = Date.now();
    },
    async recordCall(classId, who, usage, call) {
      const record = student(classId, who);
      record.tokensIn += usage.input;
      record.tokensOut += usage.output;
      record.lastSeen = Date.now();
      if (call) cls(classId).calls.push({ ...call, ...who, at: Date.now() });
    },
    async calls(classId) { return structuredClone(cls(classId).calls); },
  };
}

/* ---------- Firestore ---------- */

async function firestore(): Promise<Firestore> {
  const holder = globalThis as unknown as { __aroFirestore?: Firestore };
  if (holder.__aroFirestore) return holder.__aroFirestore;
  const { initializeApp, getApps, cert, applicationDefault } = await import("firebase-admin/app");
  const { getFirestore } = await import("firebase-admin/firestore");
  const account = process.env.FIREBASE_SERVICE_ACCOUNT;
  const app = getApps()[0] || initializeApp(account
    ? { credential: cert(JSON.parse(account)) }
    : { credential: applicationDefault(), projectId: process.env.FIREBASE_PROJECT_ID });
  const db = getFirestore(app, process.env.FIREBASE_DATABASE_ID || "(default)");
  db.settings({ ignoreUndefinedProperties: true });
  holder.__aroFirestore = db;
  return db;
}

function firestoreStore(): Store {
  const classDoc = async (id: string) => (await firestore()).collection("classes").doc(id);
  const studentDoc = async (classId: string, key: string) => (await classDoc(classId)).collection("students").doc(key);
  const toRecord = (key: string, data: Record<string, unknown>): StudentRecord => ({ ...blankStudent({ key, utorid: null }), ...data, key } as StudentRecord);
  return {
    kind: "firestore",
    async activeClass() {
      const db = await firestore();
      const active = await db.collection("meta").doc("active").get();
      const id = active.get("classId");
      if (typeof id !== "string") return null;
      const found = await db.collection("classes").doc(id).get();
      return found.exists ? ({ ...found.data(), id } as ClassInfo) : null;
    },
    async startClass(name, settings) {
      const db = await firestore();
      const info: ClassInfo = { id: newClassId(), name, createdAt: Date.now(), ...settings };
      const { id, ...fields } = info;
      const batch = db.batch();
      batch.set(db.collection("classes").doc(id), fields);
      batch.set(db.collection("meta").doc("active"), { classId: id });
      await batch.commit();
      return info;
    },
    async activeOrStart(name, settings) {
      const db = await firestore();
      const meta = db.collection("meta").doc("active");
      // A transaction: if another server creates the session first, this one is retried and finds it.
      return db.runTransaction(async (transaction) => {
        const active = await transaction.get(meta);
        const id = active.get("classId");
        if (typeof id === "string") {
          const found = await transaction.get(db.collection("classes").doc(id));
          if (found.exists) return { ...found.data(), id } as ClassInfo;
        }
        const info: ClassInfo = { id: newClassId(), name, createdAt: Date.now(), ...settings };
        const { id: newId, ...fields } = info;
        transaction.set(db.collection("classes").doc(newId), fields);
        transaction.set(meta, { classId: newId });
        return info;
      });
    },
    async updateClass(id, patch) {
      await (await classDoc(id)).update(patch);
    },
    async saveProgress(classId, who, step, answers) {
      const fields: Record<string, unknown> = { utorid: who.utorid, step, lastSeen: Date.now() };
      if (answers) fields.answers = answers;
      // mergeFields replaces each listed field whole, so answers the student cleared do not linger.
      await (await studentDoc(classId, who.key)).set(fields, { mergeFields: Object.keys(fields) });
    },
    async students(classId, since) {
      const students = (await classDoc(classId)).collection("students");
      const snapshot = since > 0 ? await students.where("lastSeen", ">", since).get() : await students.get();
      return snapshot.docs.map((doc) => toRecord(doc.id, doc.data()));
    },
    async takeCall(classId, who, caps) {
      const db = await firestore();
      const ref = await studentDoc(classId, who.key);
      await db.runTransaction(async (transaction) => {
        const current = await transaction.get(ref);
        const calls = Number(current.get("calls") || 0);
        const tokens = Number(current.get("tokensIn") || 0) + Number(current.get("tokensOut") || 0);
        if (calls >= caps.calls || tokens >= caps.tokens) throw new Failure(429, "student_limit");
        transaction.set(ref, { utorid: who.utorid, calls: calls + 1, lastSeen: Date.now() }, { mergeFields: ["utorid", "calls", "lastSeen"] });
      });
    },
    async recordCall(classId, who, usage, call) {
      const db = await firestore();
      const { FieldValue } = await import("firebase-admin/firestore");
      const batch = db.batch();
      batch.set(await studentDoc(classId, who.key), {
        utorid: who.utorid,
        tokensIn: FieldValue.increment(usage.input),
        tokensOut: FieldValue.increment(usage.output),
        lastSeen: Date.now(),
      }, { mergeFields: ["utorid", "tokensIn", "tokensOut", "lastSeen"] });
      if (call) batch.set((await classDoc(classId)).collection("calls").doc(), { ...call, ...who, at: Date.now() });
      await batch.commit();
    },
    async calls(classId) {
      const snapshot = await (await classDoc(classId)).collection("calls").orderBy("at").get();
      return snapshot.docs.map((doc) => doc.data() as CallRecord & Student & { at: number });
    },
  };
}

export function firestoreConfigured(): boolean {
  return Boolean(process.env.FIREBASE_SERVICE_ACCOUNT || process.env.FIREBASE_PROJECT_ID);
}

let chosen: Store | null = null;
export function store(): Store {
  return (chosen ||= firestoreConfigured() ? firestoreStore() : memoryStore());
}
