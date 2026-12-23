import Link from "next/link";
import { Tilt } from "./Tilt";

/** The three divisions as three colour worlds, each with its logo from the brand kit. Men and Kids carry a Coming soon label while they are not on sale. */
export function Worlds({ soon }: { soon: { men: boolean; kids: boolean } }) {
  const items = [
    { k: "women", name: "Women", line: "Refined, elegant and premium.", href: "/pages/about", cta: "About RASHEM ROOH", badge: "" },
    { k: "men", name: "Men", line: "Confident, refined and strong.", href: "/collections/men", cta: soon.men ? "See what is coming" : "Shop Men", badge: soon.men ? "Coming soon" : "" },
    { k: "kids", name: "Kids", line: "Elegant, approachable and fresh.", href: "/collections/kids", cta: soon.kids ? "See what is coming" : "Shop Kids", badge: soon.kids ? "Coming soon" : "" },
  ] as const;
  return (
    <section className="section wrap worlds" aria-labelledby="worlds-h">
      <div className="sec-head"><div><p className="eyebrow">One name</p><h2 id="worlds-h">Three colour worlds</h2></div></div>
      <div className="worlds-grid">
        {items.map((d, i) => (
          <Tilt key={d.k} className={`world-card ${d.k}`} max={5}>
            <Link href={d.href} className="world-in" style={{ "--i": i } as React.CSSProperties}>
              {d.k === "women" && <img className="world-bg" src="/world/silk-wine.webp" alt="" aria-hidden width={1200} height={1200} loading="lazy" decoding="async" />}
              {d.k === "kids" && <img className="world-bg kidsbg" src="/world/silk-ivory.webp" alt="" aria-hidden width={1200} height={1200} loading="lazy" decoding="async" />}
              {d.badge && <span className="world-badge">{d.badge}</span>}
              <img className="world-logo" src={`/brand/division-${d.k}.svg`} alt={`RASHEM ROOH ${d.name}`} width={300} height={216} loading="lazy" decoding="async" />
              <span className="world-line">{d.line}</span>
              <span className="world-cta">{d.cta} <i aria-hidden>→</i></span>
            </Link>
          </Tilt>
        ))}
      </div>
    </section>
  );
}
