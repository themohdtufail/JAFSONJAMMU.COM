/** A large serif line whose words light up one by one as it scrolls into view. Plain, fully visible text when motion is off. */
export function Statement({ text, sub }: { text: string; sub?: string }) {
  const w = text.split(" ");
  return (
    <section className="statement wrap" aria-label={text}>
      <p className="words" aria-hidden style={{ "--n": w.length } as React.CSSProperties}>{w.map((x, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{x} </span>)}</p>
      {sub && <p className="statement-sub">{sub}</p>}
    </section>
  );
}
