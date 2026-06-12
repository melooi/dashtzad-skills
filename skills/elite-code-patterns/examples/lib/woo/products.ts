// نمونه‌ی مرجع — لایه‌ی داده‌ی محصول: fetch + zod parse + reshape + cache
// مراجع: architecture.md (reshape, cache)، components.md (cache/revalidate)، typescript.md
import "server-only";
import { cache } from "react";
import { z } from "zod";
import { notFound } from "next/navigation";
import { wooFetch, WOO_TAGS } from "./client";
import { wooProductSchema, type WooProduct, type StockStatus } from "./schemas";

// ── مدل داخلی تمیز (UI فقط با این کار می‌کند، نه با شکل خام ووکامرس) ──────
export type Product = {
  id: number;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  price: number; // عددی، نه رشته
  regularPrice: number;
  isOnSale: boolean;
  stockStatus: StockStatus;
  isAvailable: boolean;
  isIndexable: boolean; // برای robots در generateMetadata
  images: { src: string; alt: string }[];
  categories: { name: string; slug: string }[];
  seo: { title?: string; description?: string };
};

const toNumber = (s: string) => (s === "" ? 0 : Number(s));

// reshape: شکل خام ووکامرس → مدل تمیز داخلی
function reshapeProduct(raw: WooProduct): Product {
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    description: raw.description,
    shortDescription: raw.short_description,
    price: toNumber(raw.sale_price || raw.price),
    regularPrice: toNumber(raw.regular_price || raw.price),
    isOnSale: raw.on_sale,
    stockStatus: raw.stock_status,
    isAvailable: raw.stock_status !== "outofstock",
    isIndexable: raw.status === "publish",
    images: raw.images.map((i) => ({ src: i.src, alt: i.alt || raw.name })),
    categories: raw.categories.map((c) => ({ name: c.name, slug: c.slug })),
    seo: {
      title: raw.yoast_head_json?.title,
      description: raw.yoast_head_json?.description,
    },
  };
}

/**
 * گرفتن یک محصول با slug.
 * با `cache()` پوشانده شده تا بین generateMetadata و بدنه‌ی صفحه فقط یک fetch بخورد.
 */
export const getProduct = cache(async (slug: string): Promise<Product> => {
  const data = await wooFetch({
    path: `products?slug=${encodeURIComponent(slug)}`,
    revalidate: 3600,
    tags: [WOO_TAGS.products],
  });
  // ووکامرس آرایه برمی‌گرداند؛ با noUncheckedIndexedAccess باید [0] را گارد کنیم
  const list = z.array(wooProductSchema).parse(data);
  const raw = list[0];
  if (!raw) notFound(); // 404 درست برای SEO و UX
  return reshapeProduct(raw);
});

/**
 * همه‌ی slugها برای sitemap و generateStaticParams.
 * ⚠️ WooCommerce حداکثر ۱۰۰ آیتم در هر صفحه می‌دهد؛ برای کاتالوگ بزرگ‌تر از ۱۰۰
 * باید روی صفحات pagination کنیم (یا در sitemap از generateSitemaps استفاده شود).
 */
export const getAllProductSlugs = cache(
  async (): Promise<{ slug: string; modified: string }[]> => {
    const PER_PAGE = 100;
    const slugSchema = z.array(
      z.object({ slug: z.string(), date_modified: z.string() }),
    );
    const all: { slug: string; modified: string }[] = [];

    for (let page = 1; ; page++) {
      const data = await wooFetch({
        path: `products?per_page=${PER_PAGE}&page=${page}&status=publish&_fields=slug,date_modified`,
        revalidate: 3600,
        tags: [WOO_TAGS.products],
      });
      const list = slugSchema.parse(data);
      all.push(...list.map((p) => ({ slug: p.slug, modified: p.date_modified })));
      if (list.length < PER_PAGE) break; // صفحه‌ی آخر
    }
    return all;
  },
);
