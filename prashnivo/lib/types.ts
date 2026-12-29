import type { ObjectId } from "mongodb";

export type User = {
  _id: ObjectId;
  name: string;
  email: string;
  hash: string;
  role: "student" | "admin";
  /** Raised when the password changes, so older login cookies stop working. */
  session: number;
  createdAt: Date;
  mocksUsed: number;
  /** Set by the admin for one student. Null means the default limit. */
  mockLimit: number | null;
  chatLimit: number | null;
  chatDay: string;
  chatUsed: number;
  blocked: boolean;
};

export type BankQuestion = { k: string; t: string; q: string; o: string[]; a: number; x: string; fixed?: number };

/** t topic, q question, o options, a index of the correct option, x explanation, s section index */
export type Question = { t: string; q: string; o: string[]; a: number; x: string; s: number };

export type Section = { name: string; count: number; minutes?: number };

export type TopicScore = { topic: string; correct: number; total: number };

export type ExamResult = {
  score: number;
  max: number;
  percent: number;
  correct: number;
  wrong: number;
  skipped: number;
  sections: { name: string; score: number; max: number; correct: number; total: number }[];
  topics: TopicScore[];
};

type AttemptBase = {
  _id: ObjectId;
  userId: ObjectId | null;
  guest?: string;
  /** Guest attempts are deleted by the database at this time. */
  expiresAt?: Date;
  slug: string;
  title: string;
  createdAt: Date;
  submittedAt?: Date;
  percent?: number;
};

export type ExamAttempt = AttemptBase & {
  kind: "quick" | "exam" | "custom";
  status: "ready" | "running" | "submitted";
  minutes: number;
  mark: number;
  negative: number;
  sectional: boolean;
  sections: Section[];
  questions: Question[];
  answers: (number | null)[];
  startedAt?: Date;
  endsAt?: Date;
  result?: ExamResult;
};

export type PlannedQuestion = { q: string; points: string };
export type Turn = { say?: string; q: string; a: string | null };
export type Report = {
  score: number;
  summary: string;
  strengths: string[];
  improve: string[];
  items: { score: number; feedback: string; better: string }[];
};

export type InterviewAttempt = AttemptBase & {
  kind: "interview";
  status: "running" | "scoring" | "submitted";
  brief: string;
  plan: PlannedQuestion[];
  turns: Turn[];
  report?: Report;
};

export type Attempt = ExamAttempt | InterviewAttempt;

export type ChatMessage = { _id: ObjectId; userId: ObjectId; role: "user" | "assistant"; text: string; at: Date };
