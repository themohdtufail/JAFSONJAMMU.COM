import { Reveal } from "./Reveal";

const PICS = [
  { f: "unboxing", w: 1600, h: 1000, cap: "Gift box, arch hang tag, thank-you card and seal", cls: "big", par: -28 },
  { f: "tags", w: 1280, h: 800, cap: "Arch hang tags in the RASHEM silk", cls: "", par: 24 },
  { f: "bag", w: 1280, h: 800, cap: "Shopping bag and gift box", cls: "", par: -18 },
  { f: "labels", w: 1280, h: 800, cap: "Woven and care labels", cls: "", par: 30 },
  { f: "mailer", w: 1280, h: 800, cap: "Mailer, garment bag and lookbook", cls: "", par: -24 },
  { f: "store", w: 1280, h: 800, cap: "The storefront", cls: "wide", par: 16 },
];

/** Brand design pictures from the RASHEM ROOH Women brand book, drifting at slightly different speeds as the page scrolls. */
export function BrandWorld() {
  return (
    <section className="section wrap bworld" aria-labelledby="bworld-h">
      <Reveal><div className="sec-head"><div><p className="eyebrow">The RASHEM world</p><h2 id="bworld-h">Wine, silk and quiet detail</h2></div></div>
        <p className="body-lg bworld-lede">Flowing sheets of wine and noir satin, a mauve foil, and a hairline between two scripts. Everything you touch is made to feel considered.</p></Reveal>
      <div className="bworld-grid">
        {PICS.map((p) => (
          <figure key={p.f} className={`bw ${p.cls}`} data-par={p.par}>
            <picture><source media="(max-width:700px)" srcSet={`/world/${p.f}-640.webp`} />
              <img src={`/world/${p.f}.webp`} alt={p.cap} width={p.w} height={p.h} loading="lazy" decoding="async" /></picture>
            <figcaption>{p.cap}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
