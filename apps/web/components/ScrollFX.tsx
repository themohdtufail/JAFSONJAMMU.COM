"use client";
import { useEffect } from "react";
import { motionOk } from "@/lib/fx";

/**
 * One light scroll listener for the whole page: a thin progress line, depth shifts for elements marked data-par, and word-by-word text reveals (.words).
 * It writes CSS variables only, so the browser does the animating. Nothing runs for reduced motion or data saver: the page is simply shown as it is.
 */
export function ScrollFX() {
  useEffect(() => {
    const root = document.documentElement;
    if (!motionOk()) { root.classList.add("no-fx"); return; }
    const par = [...document.querySelectorAll<HTMLElement>("[data-par]")]; const words = [...document.querySelectorAll<HTMLElement>(".words")];
    let raf = 0;
    const tick = () => {
      raf = 0; const vh = window.innerHeight; const max = root.scrollHeight - vh;
      root.style.setProperty("--sp", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
      for (const el of par) { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) continue; el.style.setProperty("--py", `${(((r.top + r.height / 2 - vh / 2) / vh) * Number(el.dataset.par)).toFixed(1)}px`); }
      for (const el of words) { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue; el.style.setProperty("--wp", String(Math.max(0, Math.min(1, (vh * 0.9 - r.top) / (vh * 0.5 + r.height))).toFixed(3))); }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return <div className="sprog" aria-hidden />;
}
