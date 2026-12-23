import { Inject, Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../common/prisma.service";
import { InventoryService } from "../inventory/inventory.service";
import { ContentService } from "../content/content.service";
import { MediaService } from "../media/media.service";
import { AppError } from "../common/http";

const include = { category: true, images: { orderBy: { sortOrder: "asc" as const } }, variants: { where: { isActive: true }, orderBy: [{ createdAt: "asc" as const }, { id: "asc" as const }] } };
type P = Prisma.ProductGetPayload<{ include: typeof include }>;

const ORDER = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];
/** Natural size order: letter sizes S..XXL, kids by starting age ("2-3Y"), waist sizes numerically. */
export const sizeRank = (s: string) => { const i = ORDER.indexOf(s); return i >= 0 ? i : parseFloat(s) || 999; };
export const stockStatus = (n: number) => (n <= 0 ? "OUT_OF_STOCK" : n <= 3 ? "LOW_STOCK" : "IN_STOCK");

@Injectable()
export class CatalogueService {
  constructor(@Inject(PrismaService) private prisma: PrismaService, @Inject(InventoryService) private inv: InventoryService, @Inject(MediaService) private media: MediaService, @Inject(ContentService) private content: ContentService) {}

  private async dto(products: P[]) {
    const [avail, views] = await Promise.all([this.inv.availability(products.flatMap((p) => p.variants.map((v) => v.id))), this.media.viewMany(products.flatMap((p) => p.images.map((i) => i.mediaId)).filter(Boolean) as string[])]);
    return products.map((p) => {
      const sorted = [...p.variants].sort((a, b) => sizeRank(a.size) - sizeRank(b.size));
      const variants = sorted.map((v) => { const a = avail.get(v.id) ?? 0; return { sku: v.sku, colour: v.colourName, size: v.size, pricePaise: v.pricePaise, compareAtPaise: v.compareAtPaise, available: Math.min(a, 10), stockStatus: stockStatus(a) }; });
      const colours = [...new Map(p.variants.map((v) => [v.colourName, { name: v.colourName, hex: v.colourHex }])).values()];
      const sizes = [...new Set(sorted.map((v) => v.size))];
      const total = variants.reduce((n, v) => n + (avail.get(p.variants.find((x) => x.sku === v.sku)!.id) ?? 0), 0);
      const first = p.variants[0];
      return { slug: p.slug, name: p.name, brand: p.brand, description: p.description, collection: p.collection, category: p.category.name, fabric: p.fabric, fit: p.fit,
        pricePaise: first?.pricePaise ?? 0, compareAtPaise: first?.compareAtPaise ?? null, images: p.images.filter((i) => i.kind === "IMAGE").map((i) => i.url),
        /** Pictures and videos with everything the storefront needs to load them fast: sizes, a blur preview, the dominant colour. Pictures that are only a web address have just `src`. */
        media: p.images.map((i) => { const v = i.mediaId ? views.get(i.mediaId) : undefined; return { kind: i.kind as "IMAGE" | "VIDEO", alt: i.alt || v?.alt || p.name, src: v?.src ?? i.url, srcset: v?.srcset ?? [], width: v?.width ?? null, height: v?.height ?? null, blur: v?.blur ?? null, color: v?.color ?? null, poster: v?.poster ?? null }; }), colours, sizes, variants,
        isNew: p.isNew, isBest: p.isBest, inStock: variants.some((v) => v.available > 0), fewLeft: total > 0 && total <= 12, unitsLeft: total > 0 && total <= 12 ? total : null };
    });
  }

  async list(q: { brand?: string; collection?: string; category?: string; filter?: string; sort?: string; q?: string; limit?: number }) {
    const hidden = await this.content.hiddenCollections();
    if (q.collection && hidden.includes(q.collection)) return [];
    const where: Prisma.ProductWhereInput = { status: "ACTIVE", collection: q.collection ?? { notIn: hidden } };
    if (q.brand) where.brand = { equals: q.brand, mode: "insensitive" };
    if (q.category) where.category = { name: q.category };
    if (q.filter === "new") where.isNew = true;
    if (q.filter === "best") where.isBest = true;
    if (q.q) { const t = q.q.trim(); where.OR = [{ name: { contains: t, mode: "insensitive" } }, { category: { name: { contains: t, mode: "insensitive" } } }, { collection: { contains: t, mode: "insensitive" } }, { variants: { some: { colourName: { contains: t, mode: "insensitive" } } } }]; }
    const rows = await this.prisma.product.findMany({ where, include, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: Math.min(q.limit ?? 60, 100) });
    let out = await this.dto(rows);
    if (q.filter === "sale") out = out.filter((p) => p.compareAtPaise);
    if (q.sort === "low") out.sort((a, b) => a.pricePaise - b.pricePaise);
    if (q.sort === "high") out.sort((a, b) => b.pricePaise - a.pricePaise);
    if (q.sort === "new") out.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    return out;
  }

  async bySlug(slug: string) {
    const p = await this.prisma.product.findFirst({ where: { slug, status: "ACTIVE", collection: { notIn: await this.content.hiddenCollections() } }, include });
    if (!p) throw new AppError("NOT_FOUND", "Product not found", 404);
    const [dto] = await this.dto([p]);
    const related = await this.list({ collection: p.collection, limit: 5 });
    return { ...dto!, related: related.filter((r) => r.slug !== slug).slice(0, 4) };
  }

  async brands() {
    const g = await this.prisma.product.groupBy({ by: ["brand"], where: { status: "ACTIVE", collection: { notIn: await this.content.hiddenCollections() } }, _count: true, orderBy: { brand: "asc" } });
    return g.map((b) => ({ name: b.brand, products: b._count }));
  }

  async categories() {
    const cs = await this.prisma.category.findMany({ where: { isActive: true }, orderBy: [{ collection: "asc" }, { sortOrder: "asc" }] });
    return cs.map((c) => ({ slug: c.slug, name: c.name, collection: c.collection, image: c.imageUrl }));
  }

  sizeGuides() {
    return {
      women: { columns: ["Size", "Bust", "Waist", "Hip"], unit: "cm", rows: [["XS", 81, 66, 89], ["S", 86, 71, 94], ["M", 91, 76, 99], ["L", 97, 82, 104], ["XL", 102, 87, 109]] },
      men: { columns: ["Size", "Chest", "Waist", "Shoulder", "Length"], unit: "cm", rows: [["S", 92, 78, 43, 68], ["M", 98, 84, 45, 70], ["L", 104, 90, 47, 72], ["XL", 110, 96, 49, 74], ["XXL", 116, 102, 51, 76]] },
      kids: { columns: ["Size", "Age", "Height", "Chest", "Waist"], unit: "cm", rows: [["2-3Y", "2–3 yrs", 98, 54, 52], ["4-5Y", "4–5 yrs", 110, 58, 54], ["6-7Y", "6–7 yrs", 122, 63, 56], ["8-9Y", "8–9 yrs", 134, 68, 59], ["10-11Y", "10–11 yrs", 146, 74, 62]] },
    };
  }
}
