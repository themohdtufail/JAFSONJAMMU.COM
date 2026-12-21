-- Rebrand to RASHEM ROOH. The default brand for new products changes, and demo products still carrying the old brand name are renamed.
-- Only rows whose brand is exactly 'RASHEM ROOH' are touched; any other brand a shop owner typed is left alone.
ALTER TABLE "Product" ALTER COLUMN "brand" SET DEFAULT 'RASHEM ROOH';
UPDATE "Product" SET "brand" = 'RASHEM ROOH' WHERE "brand" = 'RASHEM ROOH';
