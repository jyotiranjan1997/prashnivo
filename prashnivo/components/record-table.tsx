import Link from "next/link";
import type { Row } from "@/lib/records";
import { KIND } from "@/lib/records";
import { DeleteRecord } from "./start";

export function RecordTable({ rows, manage }: { rows: Row[]; manage?: boolean }) {
  return (
    <div className="scroll">
      <table className="table">
        <thead><tr><th>Mock</th><th className="hide-s">Type</th><th className="hide-s">Date</th><th className="r">Score</th>{manage && <><th>PDF</th><th><span className="sr">Delete</span></th></>}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td><Link href={r.href}>{r.title}</Link></td>
              <td className="hide-s">{KIND[r.kind]}</td>
              <td className="hide-s">{r.date}</td>
              <td className="r num">{r.status === "submitted" ? <b>{r.score}</b> : <span className="tag gold">{r.status === "ready" ? "Not started" : r.status === "scoring" ? "Needs scoring" : "In progress"}</span>}</td>
              {manage && <><td>{r.status === "submitted" && <a href={`/api/attempts/${r.id}/pdf`} download>PDF<span className="sr"> of {r.title}</span></a>}</td><td><DeleteRecord id={r.id} title={r.title} /></td></>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
