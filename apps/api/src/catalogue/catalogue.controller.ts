import { Controller, Get, Inject, Param, Query } from "@nestjs/common";
import { z } from "zod";
import { ContentService } from "../content/content.service";
import { CatalogueService } from "./catalogue.service";
import { parse } from "../common/http";
import { STATE_NAMES } from "../gst/gst";
import { cfg } from "../common/config";

const listQ = z.object({ brand: z.string().max(60).optional(), collection: z.enum(["women", "men", "kids"]).optional(), category: z.string().max(60).optional(), filter: z.enum(["new", "best", "sale"]).optional(), sort: z.enum(["featured", "new", "low", "high"]).optional(), q: z.string().max(80).optional(), limit: z.coerce.number().int().min(1).max(100).optional() });

@Controller()
export class CatalogueController {
  constructor(@Inject(CatalogueService) private s: CatalogueService, @Inject(ContentService) private content: ContentService) {}
  @Get("products") list(@Query() q: unknown) { return this.s.list(parse(listQ, q)); }
  @Get("products/:slug") one(@Param("slug") slug: string) { return this.s.bySlug(slug); }
  @Get("store") store() { const c = cfg().seller; return { name: "RASHEM ROOH", legalName: c.legalName, gstin: c.gstin || null, taxInvoicing: !!c.gstin, states: STATE_NAMES, cin: c.cin || null, address: c.address || null, ...cfg().contact }; }
  @Get("brands") brands() { return this.s.brands(); }
  @Get("categories") cats() { return this.s.categories(); }
  @Get("collections") async cols() { const c = await this.content.comingSoon(); return (["women", "men", "kids"] as const).map((slug) => ({ slug, name: slug === "women" ? "Women" : slug === "men" ? "Men" : "Kids", comingSoon: slug !== "women" && c[slug].active ? c[slug].message : null })); }
  @Get("search") search(@Query("q") q = "") { return this.s.list({ q: q.slice(0, 80), limit: 12 }); }
  @Get("size-guides") guides() { return this.s.sizeGuides(); }
}
