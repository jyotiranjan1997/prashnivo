/** Shows the small part of Markdown that the tutor uses. It builds React elements, so text from the AI can never run as HTML. */
function inline(s: string) {
  return s.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/).map((p, i) =>
    p.startsWith("`") && p.length > 2 ? <code key={i}>{p.slice(1, -1)}</code> : p.startsWith("**") && p.length > 4 ? <b key={i}>{p.slice(2, -2)}</b> : p,
  );
}

export function Markdown({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  text.split(/```(?:[\w+#-]*\n)?/).forEach((block, b) => {
    if (b % 2) return out.push(<pre key={`c${b}`}><code>{block.replace(/\n$/, "")}</code></pre>);
    let items: string[] = [];
    let ordered = false;
    let first = 1;
    const flush = (k: string) => {
      if (!items.length) return;
      const li = items.map((t, i) => <li key={i}>{inline(t)}</li>);
      out.push(ordered ? <ol key={k} start={first}>{li}</ol> : <ul key={k}>{li}</ul>);
      items = [];
    };
    block.split("\n").forEach((line, n) => {
      const k = `${b}-${n}`;
      const m = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)/);
      if (m) {
        if (items.length && ordered !== !!m[1]) flush(`${k}f`);
        if (!items.length) first = Number(m[1] ?? 1);
        ordered = !!m[1];
        items.push(m[2]);
        return;
      }
      if (!line.trim()) return;
      flush(`${k}f`);
      out.push(<p key={k}>{inline(line.replace(/^#+\s+/, ""))}</p>);
    });
    flush(`${b}end`);
  });
  return <div className="md">{out}</div>;
}
