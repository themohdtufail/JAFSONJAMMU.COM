# Brand kit in the system: RASHEM ROOH

The shop, back-office, emails, invoices and labels carry the **RASHEM ROOH** identity (December 2026), replacing the earlier RASHEM ROOH kit.
Source: the "RASHEM Brand Guidelines" master deck (edition 02) and the "RASHEM ROOH Women brand book" (Claude artifacts owned by the project owner).
Tokens, fonts and logo files live in `packages/design-tokens` (`tokens.css`, `tokens.json`, `fonts/`, `brand/`);
`pnpm --filter @rashem/design-tokens sync` copies fonts and brand files into each app's `public/`.

## Identity
- Name **RASHEM ROOH** (RASHEM in English, روح in Urdu, "soul"), always together. Tagline **AN EXPRESSION OF YOU**, exact wording. Divisions WOMEN, MEN, KIDS.
- Parent line: "RASHEM ROOH is a brand of Chameron Industries Private Limited." Do not add ® until registration is granted.
- Logo files (vector SVG, traced from the master artwork): `logo-horizontal-midnight.svg` (light grounds, headers, invoices), `logo-horizontal-metallic.svg` (dark grounds, footer, sidebar),
  `logo-stacked-*.svg`, `logo-master.svg` (share image), `wordmark-metallic.svg`, `mark-metallic.svg` / `mark-midnight.svg` (R monogram, labels, favicon), `division-women|men|kids.svg`.
  PNG icons (`favicon-32`, `apple-touch-icon`, `icon-192`, `icon-512`, `icon-maskable-512`) and `share.png` (1200 x 630) are rendered from the monogram and master logo.
- Minimum sizes from the book: horizontal logo 240 px wide on screen, monogram 32 px.

## Colour (master purple world)
Midnight `#150619`, Plum `#2B0E38`, Amethyst `#4A1C63`, Violet `#74318F`, Orchid `#C8A6DF`, Pearl `#EADCF2`, Ivory `#F8F3FA`. Kids uses Pearl `#F6F1F4`, Lilac `#CBB8DC`, Dusk `#5E4A78`.
Women's wine world and Men's noir world exist for division labels and packaging only; the shop is the master brand.
**Token names are unchanged** from the first kit so every screen follows the new palette: `--flame` is now violet (action colour, white text, 8.1:1), `--charcoal` plum, `--ink-ground` midnight,
`--gold` orchid, `--tangerine`/`--cream` the Kids lilac and pearl (Kids text stays ink, never white). Rename them if a later pass touches every stylesheet.

## Type
Noto Serif Display (headlines and names, light to regular, italic for quiet statements), Montserrat (body, labels, tagline in tracked capitals), Noto Nastaliq Urdu only inside the logo (outlined in the SVGs, so no font file is shipped).
Self-hosted woff2 files in `packages/design-tokens/fonts` (Noto Serif Display is a variable font, 300 to 600). The Fredoka Kids face was dropped: the guidelines forbid cartoon styling for Kids.

## Applied
Midnight hero banners with orchid glow instead of the doodle pattern, serif headlines, violet buttons with white text, orchid badges, pearl Kids sections with lilac controls (no bear mascot or Kids badge, per the guidelines),
midnight footer with the metallic logo and "Women · Men · Kids", RASHEM ROOH in page titles, manifest, checkout, emails and SMS text, invoices, packing slips, hang tags and the authenticator label.
Footer contact comes from the API (`STORE_PHONE`, `STORE_EMAIL`, `STORE_INSTAGRAM`, `STORE_TOWNS` host settings); anything unset is simply not shown.

## Open items
- **Contact details were not in the brand material.** The phone number carried over from the previous site is still the default; email, Instagram and store towns are empty until set. Confirm the phone, add the website address, CIN, GSTIN and address.
- **Product brand names**: the new migration renames products whose brand is exactly "RASHEM ROOH" to "RASHEM ROOH" and makes it the default for new products. Third-party brands the owner entered are untouched.
- **Internal names are unchanged on purpose**: package scope `@rashem/*`, the `JAFSON_JAMMU_SHOWROOM` location code (Bill OS contract and live stock records), database names, Render service names and the `jafson*.chamerondigital.com` domains. Changing them is an infrastructure task that needs the owner's approval.
- **Content in the back-office** (banners, announcement, pages) that the owner already edited keeps the saved wording. Defaults for About, home banners and the "RASHEM ROOH" block were rewritten; the About text uses only facts from the brand book.
- **Photography** is still stock imagery. Women's wine silk pattern and the stationery/packaging artwork live in the brand book, not in this repo; the old RASHEM ROOH packaging templates were removed.
- **Dark theme** tokens exist; the apps ship the light theme only.
- Invoices read **Order invoice** until `SELLER_GSTIN` is set. Hang tags still lack the Legal Metrology declarations (see the earlier note in `roadmap.md`).

## Men and Kids: coming soon (Dec 2026)
Men and Kids are not on sale yet. While a section is "coming soon":
- `/collections/men` and `/collections/kids` show a Coming soon page in that division's colour world (Men noir and silver, Kids pearl and lilac) with its division logo from the kit; the header shows a "Soon" tag on both links.
- Their products are hidden from lists, search, brands, product pages, bags, wishlists and checkout (API enforced, not just hidden on screen). The back-office still shows and edits them.
- The home banners and category tiles say Coming soon.
- **Switching on**: Back-office > Shop content > Home sections > Coming soon, untick Men or Kids and save. The first default comes from the `COMING_SOON_COLLECTIONS` host setting (men,kids); a saved back-office setting wins over it.
- Nothing else is on sale until a Women collection exists: the catalogue only has `men` and `kids` collections today.

## Motion and brand pictures (Dec 2026)
- **Pictures** in `apps/web/public/world/` (webp, 640 and full widths, 5 to 37 kB each) come from the RASHEM ROOH Women brand book: the silk wave textures (wine and ivory), the gift box, hang tags, shopping bag, labels, mailer and storefront mockups. They are brand design pictures, not product photos. Product photography is still needed.
- **Home page**: silk drifting behind the banners with the metallic R floating in 3D, a word-by-word "An expression of you." statement, three colour-world cards (Women wine, Men noir, Kids pearl) with tilt, a brand-world picture gallery drifting at different speeds, a thin scroll progress line and cross-page fades (View Transitions).
- **Rules**: one small scroll listener (`components/ScrollFX.tsx`) writes CSS variables only; nothing animates for reduced motion, data saver or 2G (`lib/fx.ts`), and the text is always readable without it. First load of the home page is about 225 kB.

## Women collection (Dec 2026)
- `women` is a third collection beside `men` and `kids` (API enums, admin pickers, categories, size guide, nav, home banners and tiles). It is never "coming soon"; only Men and Kids use that switch.
- The demo catalogue gained nine Women products (coats, dresses, blazers, a skirt, a shirt and a knit) with stock photos. They are demo data (`ALLOW_DEMO_CATALOGUE=1` in production, SKUs `JF016` onward); replace them with real products and photography from Back-office > Products.
- The Women size chart (XS to XL, bust, waist and hip in cm) is an indicative standard chart, not measured from RASHEM ROOH garments: check it against the real patterns before relying on it.
