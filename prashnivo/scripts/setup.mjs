// Asks for the settings and writes them to .env.local. Run: npm run setup
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const ask = async (q, ok = () => true, why = "") => {
  for (;;) {
    const a = (await rl.question(`${q}\n> `)).trim();
    if (ok(a)) return a;
    console.log(why);
  }
};
if (existsSync(".env.local") && (await ask(".env.local already exists. Replace it? (yes/no)")) !== "yes") process.exit(0);

const uri = await ask("MongoDB connection string (starts with mongodb+srv://)", (a) => /^mongodb(\+srv)?:\/\/[^<>\s]+$/.test(a), "It must start with mongodb+srv:// and have your real password in place of <db_password>.");
const email = await ask("Admin email", (a) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a), "Please enter a valid email.");
const password = await ask("Admin password (8 or more characters)", (a) => a.length >= 8 && !/['\n]/.test(a), "Use 8 or more characters, without the ' sign.");
const key = await ask("Gemini API key from https://aistudio.google.com/apikey (press Enter to add it later)");
rl.close();

// Next.js replaces $NAME in this file, so a real $ sign needs a backslash.
const line = (k, v) => `${k}='${v.replaceAll("$", "\\$")}'`;
writeFileSync(".env.local", [
  line("MONGODB_URI", uri),
  line("MONGODB_DB", "prashnivo"),
  line("AUTH_SECRET", randomBytes(32).toString("hex")),
  line("ADMIN_EMAIL", email),
  line("ADMIN_PASSWORD", password),
  line("GEMINI_API_KEY", key),
  line("GEMINI_MODEL", "gemini-3.5-flash-lite"),
  "",
].join("\n"), { mode: 0o600 });
console.log("Saved to .env.local. Now run: npm run dev");
