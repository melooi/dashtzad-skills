---
name: elite-code-patterns
description: >-
  الگوهای کدنویسی استخراج‌شده از مخازن توسعه‌دهندگان نخبه (Theo/T3, Lee Robinson,
  shadcn/ui, Josh Comeau, Matt Pocock, Vercel Commerce, Tailwind Labs) برای
  پروژه‌ی فروشگاهی دشت‌زاد. این اسکیل را برای هر کار کدنویسی فرانت‌اند دشت‌زاد
  استفاده کن — Next.js App Router، TypeScript، Tailwind، بک‌اند هدلس
  WooCommerce، راست‌به‌چپ/فارسی، فونت IRANYekanX، توکن‌های dz-*، و اولویت اول
  SEO. Use for any Dashtzad frontend coding task: components, pages, metadata,
  data fetching, styling, TypeScript types, performance.
---

# الگوهای کد نخبه برای دشت‌زاد

این فایل یک **router** است: قوانین اصلی + اینکه برای هر task کدام reference خوانده شود. کد و جزئیات کامل در `references/` و `examples/` است — همه را با هم نخوان.

## قوانین اصلی دشت‌زاد
- **وردپرس/ووکامرس بک‌اند اصلی است** (داده، سفارش، پرداخت). جزئیات: `architecture.md`.
- **Next.js فقط فرانت‌اند + BFF سبک** (fetch امن، reshape، cache، metadata، SEO، UI).
- **SEO اولویت اول است.**
- **RTL/فارسی/فونت IRANYekanX** رعایت شود (`dir="rtl" lang="fa"`، `ms-*`/`me-*`).
- **Server Component پیش‌فرض است.**
- **Client Component فقط برای interaction واقعی.**
- **کلیدهای WooCommerce فقط server-side** (`server-only`)؛ هرگز در کلاینت/`NEXT_PUBLIC_*`.
- **کدهای `examples/` مرجع‌اند؛ مستقیم production نشوند.**

## راهنمای استفاده سریع
برای هر task **فقط** reference مرتبط خوانده شود، نه همه:

| Task | بخوان |
|------|-------|
| UI و کامپوننت | `styling.md` + `components.md` |
| SEO، sitemap، metadata، JSON-LD، OG، فونت/CLS | `seo-performance.md` |
| داده‌ی WooCommerce، schema، fetch، cache | `architecture.md` + `typescript.md` |
| خطاهای TypeScript و type safety | `typescript.md` |
| ساختار پروژه و مسیرها | `architecture.md` |

## نقشه‌ی مرجع‌ها
| فایل | محتوا |
|------|-------|
| `references/architecture.md` | اصل معماری، اسکلت پروژه، env، کلاینت ژنریک، reshape، cache، route groups |
| `references/typescript.md` | strictness، zod، satisfies، discriminated unions، unknown سرِ مرز |
| `references/styling.md` | Tailwind، توکن `dz-*`/`@theme`، CVA، cn()، CSS vars، RTL |
| `references/seo-performance.md` | metadata، JSON-LD، sitemap، OG، فونت بدون CLS، cache/revalidate، XSS |
| `references/components.md` | Server/Client، cache()، Server Actions، useOptimistic، هوک، webhook |

## میان‌بُر تصمیم (قوانین طلایی)
هر مورد به reference خودش اشاره دارد؛ برای کد، همان فایل را باز کن.

1. JSON-LD برای هر محصول/دسته (قیمت IRR). `seo-performance.md`
2. هر داده‌ی WooCommerce را سرِ مرز با zod `.parse()` کن. `typescript.md`
3. fetch را با tag کش کن + وبهوک `revalidateTag`. `components.md`
4. فونت IRANYekanX با `next/font/local` (variable, `display:swap`). `seo-performance.md`
5. Server Component پیش‌فرض؛ `"use client"` فقط جزیره‌ی تعاملی. `components.md`
6. `generateMetadata` پویا + `cache()` روی fetch؛ canonical همیشه. `seo-performance.md`
7. env با t3-env + zod و import در `next.config`. `architecture.md`
8. کلاینت ژنریک `wooFetch<T>()` + لایه‌ی `reshape`. `architecture.md`
9. CVA + `cn()` برای کامپوننت‌های variant با `dz-*`. `styling.md`
10. توکن `dz-*` در `@theme` با کنوانسیون زوجی `X`/`X-foreground`. `styling.md`
11. tsconfig سخت: `strict` + `noUncheckedIndexedAccess`. `architecture.md`
12. `useOptimistic` + Server Action برای سبد. `components.md`
13. lazy-load سنگین‌ها با `next/dynamic`/`import()`. `components.md`
14. `satisfies` + `as const` و discriminated union. `typescript.md`
15. `<Suspense>` + `sizes` دقیق روی هر `next/image`. `seo-performance.md`
