import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@rashem/design-tokens/tokens.css";
import "./globals.css";
import "./fx.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getAnnouncement, getCollections, getPagesIndex, getStore } from "@/lib/site";
import { BagDrawer, SearchOverlay, Toasts } from "@/components/Drawers";

export const metadata: Metadata = {
  title: { default: "RASHEM ROOH | An expression of you", template: "%s | RASHEM ROOH" },
  description: "RASHEM ROOH is one premium fashion brand across Women, Men and Kids. An expression of you.",
  icons: { icon: [{ url: "/brand/favicon-32.png", sizes: "32x32" }, { url: "/brand/mark-metallic.svg", type: "image/svg+xml" }], apple: "/brand/apple-touch-icon.png" },
  openGraph: { title: "RASHEM ROOH", description: "An expression of you. Premium fashion for Women, Men and Kids.", images: [{ url: "/brand/share.png", width: 1200, height: 630 }] },
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#150619", width: "device-width", initialScale: 1, viewportFit: "cover" };

export const revalidate = 60;

export default async function Root({ children }: { children: ReactNode }) {
  const [bar, index, store, cols] = await Promise.all([getAnnouncement(), getPagesIndex(), getStore(), getCollections()]);
  const soon = cols.filter((c) => c.comingSoon).map((c) => c.slug);
  return (
    <html lang="en-IN">
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Providers>
          <Header soon={soon} announcement={bar?.active && bar.text ? { text: bar.text, href: bar.href } : null} /><main id="main">{children}</main><Footer pages={index} store={store} /><BagDrawer /><SearchOverlay /><Toasts />
        </Providers>
      </body>
    </html>
  );
}
