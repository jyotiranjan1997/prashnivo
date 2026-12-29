import "server-only";
import path from "node:path";
import PDFDocument from "pdfkit";
import type { Attempt, ExamAttempt, InterviewAttempt } from "./types";

const INK = "#10173a";
const MUTED = "#555d80";
const BLUE = "#2438d6";
const GREEN = "#0a6b42";
const RED = "#b32a16";
const LINE = "#cfd6f5";

const font = (name: string) => path.join(process.cwd(), "assets", "fonts", name);

type Style = { size?: number; bold?: boolean; color?: string; indent?: number; gap?: number };

export async function resultPdf(a: Attempt, name: string): Promise<Buffer> {
  const doc = new PDFDocument({ size: "A4", margins: { top: 48, bottom: 56, left: 48, right: 48 }, bufferPages: true, info: { Title: `${a.title} - Prashnivo` } });
  const chunks: Buffer[] = [];
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (c: Buffer) => chunks.push(c)).on("end", () => resolve(Buffer.concat(chunks))).on("error", reject);
  });
  doc.registerFont("text", font("DejaVuSans.ttf"));
  doc.registerFont("bold", font("DejaVuSans-Bold.ttf"));
  doc.registerFont("odia", font("NotoSansOriya.ttf"));
  doc.registerFont("hindi", font("NotoSansDevanagari.ttf"));
  const left = 48;
  const width = doc.page.width - 96;
  const bottom = () => doc.page.height - 56;

  // One font does not hold every script, so a line is written in pieces.
  function pieces(s: string, bold?: boolean) {
    const out: { font: string; text: string }[] = [];
    for (const [part] of s.matchAll(/[\u0B00-\u0B7F][\u0B00-\u0B7F\u0964\u0965\u200C\u200D ]*|[\u0900-\u0963\u0966-\u097F][\u0900-\u097F\u200C\u200D ]*|[^\u0900-\u097F\u0B00-\u0B7F]+|[\u0964\u0965]/g)) {
      const c = part.charCodeAt(0);
      out.push({ font: c >= 0xb00 && c <= 0xb7f ? "odia" : c >= 0x900 && c <= 0x97f ? "hindi" : bold ? "bold" : "text", text: part });
    }
    return out;
  }

  function write(s: string, { size = 10, bold, color = INK, indent = 0, gap = 4 }: Style = {}) {
    for (const line of s.split("\n")) {
      const parts = pieces(line || " ", bold);
      doc.fillColor(color).fontSize(size);
      doc.x = left + indent;
      parts.forEach((p, i) => {
        doc.font(p.font).text(p.text, { width: width - indent, continued: i < parts.length - 1, lineGap: 2 });
      });
    }
    doc.y += gap;
  }
  const room = (h: number) => {
    if (doc.y + h > bottom()) doc.addPage();
  };
  const rule = () => {
    doc.y += 4;
    doc.moveTo(left, doc.y).lineTo(left + width, doc.y).lineWidth(0.7).strokeColor(LINE).stroke();
    doc.y += 9;
  };

  // Heading with the score on top
  const when = (a.submittedAt ?? a.createdAt).toLocaleDateString("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });
  write("Prashnivo", { size: 11, bold: true, color: BLUE, gap: 6 });
  write(a.title, { size: 20, bold: true, gap: 2 });
  write(`${name}, ${when}`, { color: MUTED, gap: 12 });
  if (a.kind === "interview") interview(a);
  else exam(a);

  const pages = doc.bufferedPageRange();
  for (let i = 0; i < pages.count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;
    doc.font("text").fontSize(8).fillColor(MUTED).text(`Page ${i + 1} of ${pages.count}`, left, doc.page.height - 34, { width, align: "right" });
  }
  doc.end();
  return done;

  function exam(e: ExamAttempt) {
    const r = e.result!;
    write(`${r.score} / ${r.max}`, { size: 34, bold: true, color: BLUE, gap: 2 });
    write(`${r.percent}%   Correct ${r.correct}   Wrong ${r.wrong}   Not answered ${r.skipped}`, { size: 11, gap: 4 });
    write(`+${e.mark} for a correct answer, -${e.negative} for a wrong answer`, { color: MUTED, size: 9, gap: 6 });
    if (e.sections.length > 1) {
      rule();
      for (const s of r.sections) write(`${s.name}: ${s.score} / ${s.max} (${s.correct} of ${s.total} correct)`);
    }
    rule();
    write("Answers and explanations", { size: 14, bold: true, gap: 8 });
    e.questions.forEach((q, i) => {
      room(130);
      const mine = e.answers[i];
      const [mark, color] = mine === null ? ["Not answered", MUTED] : mine === q.a ? ["Correct", GREEN] : ["Wrong", RED];
      write(`${i + 1}. ${q.q}`, { bold: true, gap: 4 });
      q.o.forEach((o, j) => {
        const note = j === q.a ? "  (correct answer)" : j === mine ? "  (your answer)" : "";
        write(`${"ABCD"[j]}. ${o}${note}`, { indent: 14, bold: j === q.a, color: j === q.a ? GREEN : j === mine ? RED : INK, gap: 1 });
      });
      doc.y += 3;
      write(mark, { indent: 14, bold: true, color, size: 9, gap: 1 });
      write(q.x, { indent: 14, color: MUTED, size: 9.5, gap: 12 });
    });
  }

  function interview(v: InterviewAttempt) {
    const r = v.report!;
    write(`${r.score} / 100`, { size: 34, bold: true, color: BLUE, gap: 4 });
    write(r.summary, { size: 11, gap: 8 });
    if (r.strengths.length) {
      write("What went well", { bold: true, size: 12 });
      r.strengths.forEach((s) => write(`• ${s}`, { gap: 2 }));
      doc.y += 6;
    }
    if (r.improve.length) {
      write("What to improve", { bold: true, size: 12 });
      r.improve.forEach((s) => write(`• ${s}`, { gap: 2 }));
    }
    rule();
    v.turns.forEach((t, i) => {
      room(140);
      const it = r.items[i];
      write(`${i + 1}. ${t.q}`, { bold: true });
      write(`${it.score} / 10`, { bold: true, color: BLUE, size: 11 });
      write("Your answer", { bold: true, size: 9, color: MUTED, gap: 1 });
      write(t.a || "No answer", { gap: 6 });
      write("Feedback", { bold: true, size: 9, color: MUTED, gap: 1 });
      write(it.feedback, { gap: 6 });
      write("A better answer", { bold: true, size: 9, color: GREEN, gap: 1 });
      write(it.better, { gap: 16 });
    });
  }
}
