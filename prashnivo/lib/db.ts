import "server-only";
import { MongoClient, type Collection, type Db } from "mongodb";
import type { Attempt, ChatMessage, User } from "./types";

type Throttle = { _id: string; count: number; expiresAt: Date };
type Settings = { _id: "limits"; mocks: number; chat: number };

const store = globalThis as unknown as { prashnivoDb?: Promise<Db> };

async function connect(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. See README.md, step 2.");
  const client = await new MongoClient(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 8000 }).connect();
  const db = client.db(process.env.MONGODB_DB || "prashnivo");
  await Promise.all([
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("attempts").createIndex({ userId: 1, createdAt: -1 }),
    db.collection("attempts").createIndex({ guest: 1 }, { sparse: true }),
    db.collection("attempts").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("chats").createIndex({ userId: 1, at: 1 }),
    db.collection("throttles").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
  return db;
}

export function getDb() {
  // One connection is shared by all requests. A failed attempt is not kept.
  store.prashnivoDb ??= connect().catch((e) => {
    store.prashnivoDb = undefined;
    throw e;
  });
  return store.prashnivoDb;
}

const col = async <T extends object>(name: string) => (await getDb()).collection(name) as unknown as Collection<T>;
export const users = () => col<User>("users");
export const attempts = () => col<Attempt>("attempts");
export const chats = () => col<ChatMessage>("chats");
export const throttles = () => col<Throttle>("throttles");
export const settings = () => col<Settings>("settings");
