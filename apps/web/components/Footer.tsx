import Link from "next/link";
import type { StoreInfo } from "@/lib/site";
const HELP = ["shipping", "faq", "contact"], CO = ["about", "privacy", "terms"], SKIP = ["returns"];
export function Footer({ pages, store }: { pages: { slug: string; title: string }[]; store: StoreInfo }) {
  const pg = (slug: string) => pages.find((x) => x.slug === slug); const extra = pages.filter((x) => ![...HELP, ...CO, ...SKIP].includes(x.slug));
  const tel = store.phone?.replace(/[^\d+]/g, "");
  return (
    <footer className="foot">
      <div className="wrap cols">
        <div><img src="/brand/logo-horizontal-metallic.svg" alt="RASHEM ROOH" width={190} height={49} /><p>An expression of you.</p><p className="foot-div">Women · Men · Kids</p></div>
        <div>
          {store.stores.length > 0 && <><h2 className="foot-h">Stores</h2><p>{store.stores.join(" · ")}</p></>}
          {(store.phone || store.email) && <><h2 className="foot-h">Contact</h2><p>{store.phone && <a href={`tel:${tel}`}>{store.phone}</a>}{store.phone && store.email && <br />}{store.email && <a href={`mailto:${store.email}`}>{store.email}</a>}</p></>}
          {store.instagram && <><h2 className="foot-h">Follow</h2><p>Instagram: {store.instagram}</p></>}
        </div>
        <div><h2 className="foot-h">Help</h2><Link href="/track">Track my order</Link><Link href="/returns">Returns and exchange</Link><Link href="/size-guide">Size guide</Link>{HELP.map((k) => pg(k)).filter(Boolean).map((x) => <Link key={x!.slug} href={`/pages/${x!.slug}`}>{x!.title}</Link>)}</div>
        <div><h2 className="foot-h">Company</h2>{[...CO.map((k) => pg(k)), ...extra].filter(Boolean).map((x) => <Link key={x!.slug} href={`/pages/${x!.slug}`}>{x!.title}</Link>)}</div>
      </div>
      <div className="wrap legal">RASHEM ROOH is a brand of Chameron Industries Private Limited.</div>
    </footer>
  );
}
