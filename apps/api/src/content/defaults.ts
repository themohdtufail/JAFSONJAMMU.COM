import { pages as legacy } from "./default-pages";
import type { Home, Page } from "./schemas";

/** What the storefront shows until the content is edited: the original two section banners, the original wording, and the original announcement. */
export const defaultHome = (): Home => ({
  hero: { slides: [
    { id: "womenswear", theme: "neutral", eyebrow: "Women", headline: "RASHEM ROOH Women", text: "Refined, elegant and premium.", ctaLabel: "Shop Women", ctaHref: "/collections/women", mediaId: null, active: true },
    { id: "menswear", theme: "men", eyebrow: "Men · Coming soon", headline: "RASHEM ROOH Men", text: "Confident, refined and strong. Arriving soon.", ctaLabel: "See what is coming", ctaHref: "/collections/men", mediaId: null, active: true },
    { id: "kidswear", theme: "kids", eyebrow: "Kids · Coming soon", headline: "RASHEM ROOH Kids", text: "Elegant, approachable pieces for growing up. Arriving soon.", ctaLabel: "See what is coming", ctaHref: "/collections/kids", mediaId: null, active: true },
  ] },
  categories: { active: true, eyebrow: "Browse", title: "Shop by category", items: [
    { title: "Dresses", collection: "women", category: "Dresses", mediaId: null }, { title: "Coats", collection: "women", category: "Coats", mediaId: null },
    { title: "Blazers", collection: "women", category: "Blazers", mediaId: null }, { title: "Skirts", collection: "women", category: "Skirts", mediaId: null },
    { title: "Men's blazers", collection: "men", category: "Blazers", mediaId: null }, { title: "Kids sets", collection: "kids", category: "Sets", mediaId: null },
  ] },
  newArrivals: { active: true, eyebrow: "Just in", title: "New arrivals" },
  bestsellers: { active: true, eyebrow: "Most bought", title: "Bestsellers" },
  stores: { active: true, eyebrow: "RASHEM ROOH", title: "An expression of you", text: "One premium fashion brand across Women, Men and Kids, from Chameron Industries Private Limited.", towns: "Women · Men · Kids", phone: "+91 7006158072" },
});
export const defaultAnnouncement = () => ({ active: true, text: "Free delivery on orders above ₹1,999. Cash on delivery available.", href: "" });
export const defaultPages = (): Record<string, Page> => Object.fromEntries(Object.entries(legacy).map(([k, v]) => [k, { title: v.title, intro: v.intro, sections: v.sections.map(([heading, body]) => ({ heading, body })) }]));
