import "reflect-metadata";
import { Test } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AppModule } from "../src/app.module";
import { configureApp } from "../src/common/http";
import { PrismaService } from "../src/common/prisma.service";

let app: INestApplication, db: PrismaService; const A = { "x-admin-key": "test-admin" }; const api = () => request(app.getHttpServer());
beforeAll(async () => { process.env.COMING_SOON_COLLECTIONS = "men,kids"; const m = await Test.createTestingModule({ imports: [AppModule] }).compile(); app = m.createNestApplication({ rawBody: true }); configureApp(app); await app.init(); db = app.get(PrismaService); await db.siteContent.deleteMany(); await db.siteContentRevision.deleteMany(); });
afterAll(async () => { process.env.COMING_SOON_COLLECTIONS = ""; await db.siteContent.deleteMany(); await db.siteContentRevision.deleteMany(); await app.close(); });
const mk = async (name: string, collection: "women" | "men" | "kids") => {
  const r = await api().post("/v1/admin/products").set(A).send({ name, brand: "RASHEM ROOH", collection, category: "Shirts", description: "A test product description.", fabric: "Cotton", fit: "Regular", pricePaise: 149900, images: ["https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800"], colours: [{ name: "Navy", hex: "#1c2b4a" }], sizes: ["M"], initialStock: 4 });
  const slug = r.body.data.slug as string; await api().put(`/v1/admin/products/${slug}/status`).set(A).send({ status: "ACTIVE" });
  const p = (await api().get(`/v1/admin/products/${slug}`).set(A)).body.data; return { slug, sku: p.variants[0].sku as string };
};

describe("Men and Kids are coming soon", () => {
  it("keeps their products out of lists, search, brands, product pages, bags and checkout, and says so on /collections", async () => {
    const men = await mk("Soon Men Shirt", "men"), kids = await mk("Soon Kids Tee", "kids"), women = await mk("Live Women Dress", "women");
    const cols = (await api().get("/v1/collections")).body.data; expect(cols.map((c: any) => [c.slug, !!c.comingSoon])).toEqual([["women", false], ["men", true], ["kids", true]]); expect(cols[1].comingSoon).toContain("Confident");
    const all = (await api().get("/v1/products?limit=100")).body.data.map((p: any) => p.slug); expect(all).not.toContain(men.slug); expect(all).not.toContain(kids.slug); expect(all).toContain(women.slug);
    expect((await api().get(`/v1/products/${women.slug}`)).status).toBe(200); expect((await api().get("/v1/products?collection=women")).body.data.map((p: any) => p.slug)).toContain(women.slug);
    expect((await api().post("/v1/checkout/quote").send({ lines: [{ sku: women.sku, quantity: 1 }], pincode: "180001", fulfilmentType: "COURIER", paymentMethod: "UPI" })).status).toBe(200);
    expect((await api().get("/v1/products?collection=men")).body.data).toEqual([]); expect((await api().get("/v1/search?q=Soon")).body.data).toEqual([]);
    expect((await api().get(`/v1/products/${men.slug}`)).status).toBe(404); expect((await api().get(`/v1/products/${kids.slug}`)).status).toBe(404);
    const byBrand = (await api().get("/v1/products?brand=RASHEM%20ROOH&limit=100")).body.data.map((p: any) => p.slug); expect(byBrand).not.toContain(men.slug); expect(byBrand).not.toContain(kids.slug); expect(byBrand).toContain(women.slug);
    const q = await api().post("/v1/checkout/quote").send({ lines: [{ sku: men.sku, quantity: 1 }], pincode: "180001", fulfilmentType: "COURIER", paymentMethod: "UPI" }); expect(q.status).toBe(422); expect(q.body.error.code).toBe("INVALID_SKU");
    expect((await api().get(`/v1/admin/products/${men.slug}`).set(A)).status).toBe(200);
    const home = (await api().get("/v1/content/home")).body.data; expect(home.comingSoon).toMatchObject({ men: { active: true }, kids: { active: true } });
  });

  it("goes on sale for one collection when the back-office switches it off, and the setting is shown as saved", async () => {
    const men = await mk("Live Men Shirt", "men");
    const cur = (await api().get("/v1/admin/content/home").set(A)).body.data; expect(cur.data.comingSoon.men.active).toBe(true);
    const next = { ...cur.data, comingSoon: { men: { active: false, message: "" }, kids: { active: true, message: "Kids is almost here." } } };
    const s = await api().put("/v1/admin/content/home").set(A).send({ data: next, expectedVersion: cur.version }); expect(s.body).toMatchObject({ success: true });
    expect((await api().get(`/v1/products/${men.slug}`)).status).toBe(200); expect((await api().get("/v1/products?collection=men")).body.data.map((p: any) => p.slug)).toContain(men.slug);
    const cols = (await api().get("/v1/collections")).body.data; expect(cols[1].comingSoon).toBeNull(); expect(cols[2].comingSoon).toBe("Kids is almost here.");
    const q = await api().post("/v1/checkout/quote").send({ lines: [{ sku: men.sku, quantity: 1 }], pincode: "180001", fulfilmentType: "COURIER", paymentMethod: "UPI" }); expect(q.status).toBe(200);
  });
});
