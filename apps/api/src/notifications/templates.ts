/** What customers are told, in one place. SMS content is `vars` for a registered template (the text here is for the log and for staff to compare); email is plain text plus simple HTML. */
export type Template = "ORDER_CONFIRMED" | "ORDER_DISPATCHED" | "ORDER_READY_FOR_PICKUP" | "ORDER_DELIVERED" | "ORDER_CANCELLED" | "REFUND_STARTED";
export interface Ctx { number: string; name: string; trackUrl: string; totalRupees: string; pickupCode?: string | null }
export const STATUS_TEMPLATE: Record<string, Template> = { CONFIRMED: "ORDER_CONFIRMED", DISPATCHED: "ORDER_DISPATCHED", READY_FOR_PICKUP: "ORDER_READY_FOR_PICKUP", DELIVERED: "ORDER_DELIVERED", COLLECTED: "ORDER_DELIVERED", CANCELLED: "ORDER_CANCELLED" };

const first = (n: string) => (n.split(/\s+/)[0] || "there").slice(0, 30);
const L: Record<Template, (c: Ctx) => { subject: string; lines: string[]; sms: string }> = {
  ORDER_CONFIRMED: (c) => ({ subject: `Order ${c.number} confirmed`, lines: [`Hi ${first(c.name)}, thank you for shopping with RASHEM ROOH.`, `Your order ${c.number} (total ${c.totalRupees}) is confirmed and we're getting it ready.`], sms: `RASHEM ROOH: order ${c.number} confirmed, total ${c.totalRupees}. Track: ${c.trackUrl}` }),
  ORDER_DISPATCHED: (c) => ({ subject: `Order ${c.number} is on its way`, lines: [`Hi ${first(c.name)}, your order ${c.number} has been dispatched.`, "You can follow it from the link below."], sms: `RASHEM ROOH: order ${c.number} is on its way. Track: ${c.trackUrl}` }),
  ORDER_READY_FOR_PICKUP: (c) => ({ subject: `Order ${c.number} is ready for pickup`, lines: [`Hi ${first(c.name)}, your order ${c.number} is ready at our showroom.`, `Show this pickup code at the counter: ${c.pickupCode ?? ""}`], sms: `RASHEM ROOH: order ${c.number} is ready for pickup. Code ${c.pickupCode ?? ""}. ${c.trackUrl}` }),
  ORDER_DELIVERED: (c) => ({ subject: `Order ${c.number} delivered`, lines: [`Hi ${first(c.name)}, your order ${c.number} is complete. We hope you love it.`, "If something isn't right, you can return or exchange it within 7 days from the link below."], sms: `RASHEM ROOH: order ${c.number} delivered. Returns within 7 days: ${c.trackUrl}` }),
  ORDER_CANCELLED: (c) => ({ subject: `Order ${c.number} cancelled`, lines: [`Hi ${first(c.name)}, your order ${c.number} has been cancelled.`, "If you paid online, the refund goes back to your original payment method."], sms: `RASHEM ROOH: order ${c.number} was cancelled. Any online payment is refunded to the original method.` }),
  REFUND_STARTED: (c) => ({ subject: `Refund started for order ${c.number}`, lines: [`Hi ${first(c.name)}, we have started a refund for order ${c.number}.`, "Banks usually take 5 to 7 working days to show it."], sms: `RASHEM ROOH: refund started for order ${c.number}. Banks take 5-7 working days.` }),
};
const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]!));

export function render(t: Template, c: Ctx) {
  const x = L[t](c);
  const text = [...x.lines, "", `Order details: ${c.trackUrl}`, "", "RASHEM ROOH, a brand of Chameron Industries Private Limited"].join("\n");
  const html = `<div style="font-family:Montserrat,Arial,sans-serif;font-size:15px;line-height:1.6;color:#150619;max-width:520px;margin:0 auto"><div style="background:#150619;padding:22px 24px;text-align:center"><div style="font-family:'Noto Serif Display',Georgia,serif;font-size:24px;letter-spacing:0.28em;color:#EADCF2">RASHEM ROOH</div><div style="font-size:10px;letter-spacing:0.4em;color:#C8A6DF;margin-top:6px">AN EXPRESSION OF YOU</div></div><div style="padding:24px 24px 8px">${x.lines.map((l) => `<p style="margin:0 0 12px">${esc(l)}</p>`).join("")}<p style="margin:20px 0"><a href="${esc(c.trackUrl)}" style="display:inline-block;background:#74318F;color:#ffffff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:600">View your order</a></p></div><p style="color:#4E3A58;font-size:12px;padding:0 24px 24px;margin:0">RASHEM ROOH, a brand of Chameron Industries Private Limited</p></div>`;
  return { subject: x.subject, text, html, sms: x.sms, vars: { name: first(c.name), order: c.number, link: c.trackUrl, total: c.totalRupees, code: c.pickupCode ?? "" } as Record<string, string> };
}
