import Link from "next/link";

export function Logo({ href = "/", light }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className={`logo ${light ? "light" : ""}`}>
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="var(--blue)" />
        <g fill="var(--gold)">
          {[[10, 11], [16, 7], [22, 11], [16, 17.5], [16, 25]].map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="2.6" />)}
        </g>
      </svg>
      Prashnivo
    </Link>
  );
}

const MARK = [
  "...........",
  "...#####...",
  "..##...##..",
  "..##...##..",
  ".......##..",
  "......##...",
  ".....##....",
  ".....##....",
  "...........",
  ".....##....",
  ".....##....",
  "...........",
];

/** An answer sheet whose filled bubbles make a question mark. */
export function BubbleMark() {
  return (
    <svg className="dots" viewBox="0 0 220 240" aria-hidden="true">
      {MARK.flatMap((line, y) =>
        [...line].map((c, x) => (
          <circle key={`${x}-${y}`} cx={x * 20 + 10} cy={y * 20 + 10} r="7.4" fill={c === "#" ? "#ffb31a" : "none"} stroke={c === "#" ? "#ffb31a" : "#fff"} strokeOpacity={c === "#" ? 1 : 0.38} strokeWidth="1.4" />
        )),
      )}
    </svg>
  );
}
