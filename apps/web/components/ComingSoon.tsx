import Link from "next/link";

/** A collection that is not on sale yet. Men uses the noir colour world, Kids the pearl one, each with its division logo from the brand kit. */
export function ComingSoon({ slug, name, message }: { slug: "men" | "kids"; name: string; message: string }) {
  return (
    <section className={`soon-page ${slug}`} aria-labelledby="soon-h">
      <div className="wrap soon-in">
        <img src={`/brand/division-${slug}.svg`} alt={`RASHEM ROOH ${name}`} width={360} height={259} className="soon-logo" />
        <p className="eyebrow">Coming soon</p>
        <h1 id="soon-h">{name} is arriving soon</h1>
        <p className="lede">{message}</p>
        <div className="soon-actions"><Link href="/" className={`btn ${slug === "men" ? "" : "kids"}`}>Back to home</Link></div>
      </div>
    </section>
  );
}
