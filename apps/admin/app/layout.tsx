import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@rashem/design-tokens/tokens.css";
import "./globals.css";
import { Shell } from "@/components/Shell";
export const metadata: Metadata = { title: { default: "RASHEM ROOH Back-office", template: "%s | RASHEM ROOH Back-office" }, robots: { index: false, follow: false }, icons: { icon: "/brand/favicon-32.png", apple: "/brand/apple-touch-icon.png" } };
export default function Root({ children }: { children: ReactNode }) {
  return (<html lang="en-IN"><body><Shell>{children}</Shell></body></html>);
}
