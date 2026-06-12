// نمونه‌ی مرجع — sitemap داینامیک از WooCommerce (app/sitemap.ts)
// مرجع: references/seo-performance.md → «sitemap داینامیک از API با Promise.all موازی»
import type { MetadataRoute } from "next";
import { env } from "../lib/woo/env";
import { getAllProductSlugs } from "../lib/woo/products";

const BASE = env.NEXT_PUBLIC_SITE_URL;

// ⚠️ هر فایل sitemap حداکثر ۵۰٬۰۰۰ URL را پشتیبانی می‌کند و getAllProductSlugs
// روی همه‌ی صفحات pagination می‌کند. برای کاتالوگ خیلی بزرگ، sitemap را با
// `generateSitemaps()` به چند فایل تکه کن (sitemap/[id].xml).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // منابع را موازی fetch کن (نه پشت‌سرهم)
  const [products /*, categories */] = await Promise.all([
    getAllProductSlugs(),
    // getAllCategorySlugs(),
  ]);

  const productRoutes = products.map((p) => ({
    url: `${BASE}/product/${p.slug}`,
    lastModified: p.modified, // از date_modified واقعی → سیگنال تازگی درست
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  const staticRoutes = [""].map((r) => ({
    url: `${BASE}${r}`,
    lastModified: new Date().toISOString(),
  }));

  return [...staticRoutes, ...productRoutes];
}
