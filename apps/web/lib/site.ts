import { apiCached } from "./api";
import type { Media } from "./img";

/** Editable content (home banners, announcement, pages) as the API serves it. If the API can't be reached the original wording is shown, so the shop is never blank. */
export interface Slide { id: string; theme: "men" | "kids" | "neutral"; eyebrow: string; headline: string; text: string; ctaLabel: string; ctaHref: string; image: (Pick<Media, "src" | "srcset" | "width" | "height" | "blur" | "color" | "alt">) | null }
export interface Tile { title: string; collection: "women" | "men" | "kids"; category: string; image: Slide["image"] }
export interface Block { active: boolean; eyebrow: string; title: string }
export type SoonMap = Record<"men" | "kids", { active: boolean; message: string }>;
export interface HomeContent { comingSoon?: SoonMap; hero: { slides: Slide[] }; categories: Block & { items: Tile[] }; newArrivals: Block; bestsellers: Block; stores: Block & { text: string; towns: string; phone: string } }
export interface Announcement { active: boolean; text: string; href: string }
export interface PageContent { slug: string; title: string; intro: string; sections: { heading: string; body: string }[] }

const FALLBACK_HOME: HomeContent = {
  comingSoon: { men: { active: true, message: "Confident, refined and strong." }, kids: { active: true, message: "Elegant, approachable pieces for growing up." } },
  hero: { slides: [
    { id: "womenswear", theme: "neutral", eyebrow: "Women", headline: "RASHEM ROOH Women", text: "Refined, elegant and premium.", ctaLabel: "Shop Women", ctaHref: "/collections/women", image: null },
    { id: "menswear", theme: "men", eyebrow: "Men · Coming soon", headline: "RASHEM ROOH Men", text: "Confident, refined and strong. Arriving soon.", ctaLabel: "See what is coming", ctaHref: "/collections/men", image: null },
    { id: "kidswear", theme: "kids", eyebrow: "Kids · Coming soon", headline: "RASHEM ROOH Kids", text: "Elegant, approachable pieces for growing up. Arriving soon.", ctaLabel: "See what is coming", ctaHref: "/collections/kids", image: null },
  ] },
  categories: { active: true, eyebrow: "Browse", title: "Shop by category", items: [
    { title: "Dresses", collection: "women", category: "Dresses", image: null }, { title: "Coats", collection: "women", category: "Coats", image: null },
    { title: "Blazers", collection: "women", category: "Blazers", image: null }, { title: "Skirts", collection: "women", category: "Skirts", image: null },
    { title: "Men's blazers", collection: "men", category: "Blazers", image: null }, { title: "Kids sets", collection: "kids", category: "Sets", image: null },
  ] },
  newArrivals: { active: true, eyebrow: "Just in", title: "New arrivals" }, bestsellers: { active: true, eyebrow: "Most bought", title: "Bestsellers" },
  stores: { active: true, eyebrow: "RASHEM ROOH", title: "An expression of you", text: "One premium fashion brand across Women, Men and Kids, from Chameron Industries Private Limited.", towns: "Women · Men · Kids", phone: "+91 7006158072" },
};
export const getHome = () => apiCached<HomeContent>("/content/home").catch(() => FALLBACK_HOME);
export interface CollectionInfo { slug: "women" | "men" | "kids"; name: string; comingSoon: string | null }
export const getCollections = () => apiCached<CollectionInfo[]>("/collections").catch((): CollectionInfo[] => [{ slug: "women", name: "Women", comingSoon: null }, { slug: "men", name: "Men", comingSoon: "Confident, refined and strong." }, { slug: "kids", name: "Kids", comingSoon: "Elegant, approachable pieces for growing up." }]);
export const getAnnouncement = () => apiCached<Announcement | null>("/content/announcement").catch(() => ({ active: true, text: "Free delivery on orders above ₹1,999. Cash on delivery available.", href: "" }));
const FALLBACK_PAGES = [["about", "About RASHEM ROOH"], ["contact", "Contact us"], ["faq", "FAQs"], ["shipping", "Shipping policy"], ["returns", "Returns & exchange policy"], ["privacy", "Privacy policy"], ["terms", "Terms of use"]].map(([slug, title]) => ({ slug: slug!, title: title! }));
export const getPagesIndex = () => apiCached<{ slug: string; title: string }[]>("/content/pages").catch(() => FALLBACK_PAGES);
export interface StoreInfo { phone: string | null; email: string | null; instagram: string | null; stores: string[] }
export const getStore = () => apiCached<StoreInfo>("/store").catch((): StoreInfo => ({ phone: "+91 7006158072", email: null, instagram: null, stores: [] }));
export const getPage = (slug: string) => apiCached<PageContent>(`/content/pages/${encodeURIComponent(slug)}`);
