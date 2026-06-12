// نمونه‌ی مرجع — zod schema به‌عنوان تک‌منبع تایپ + اعتبارسنجی runtime
// مرجع: references/typescript.md → «zod schema به‌عنوان تک‌منبع تایپ»
import { z } from "zod";

// ── ثابت‌های دامنه با as const (الگوی Matt Pocock) ───────────────────────
export const STOCK_STATUSES = ["instock", "outofstock", "onbackorder"] as const;
export type StockStatus = (typeof STOCK_STATUSES)[number];

// ── شکل خام پاسخ WooCommerce (فقط فیلدهای لازم) ──────────────────────────
// WooCommerce فیلدهای زیاد و تو‌در‌تو می‌دهد؛ فقط نیازها را اعتبارسنجی می‌کنیم.
const wooImageSchema = z.object({
  id: z.number(),
  src: z.string().url(),
  alt: z.string().default(""),
});

const wooCategoryRefSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
});

export const wooProductSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  permalink: z.string().url().optional(),
  date_modified: z.string(), // برای lastModified در sitemap
  description: z.string().default(""),
  short_description: z.string().default(""),
  price: z.string(), // ووکامرس قیمت را رشته می‌دهد (ریال/تومان)
  regular_price: z.string().default(""),
  sale_price: z.string().default(""),
  on_sale: z.boolean().default(false),
  stock_status: z.enum(STOCK_STATUSES),
  status: z.enum(["publish", "draft", "pending", "private"]).default("publish"),
  images: z.array(wooImageSchema).default([]),
  categories: z.array(wooCategoryRefSchema).default([]),
  // متای SEO احتمالی از افزونه (Yoast/RankMath) — اختیاری
  yoast_head_json: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
    })
    .partial()
    .optional(),
});

export type WooProduct = z.infer<typeof wooProductSchema>;
