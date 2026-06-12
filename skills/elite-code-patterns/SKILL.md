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

این اسکیل مجموعه‌ای از الگوهای **عینی و قابل‌انتقال** است که خط‌به‌خط از کد
توسعه‌دهندگان و تیم‌های مرجع استخراج شده. هر الگو کد واقعی، دلیل بهینه بودن، و
نگاشت دقیق به استک دشت‌زاد را دارد.

## استک دشت‌زاد (بافت پروژه)
- **فریم‌ورک:** Next.js App Router + TypeScript (strict)
- **استایل:** Tailwind CSS، توکن‌های سفارشی `dz-*`، RTL/فارسی، فونت IRANYekanX، پایه‌ی rem برابر ۱۰px
- **بک‌اند:** هدلس WooCommerce REST API (نه Prisma، نه دیتابیس مستقیم)
- **میزبانی:** VPS ایرانی (نه Vercel) — پس امکانات اختصاصی Vercel با احتیاط
- **اولویت #۱:** SEO و Core Web Vitals
- **تیم:** تک‌توسعه‌دهنده — پس کاهش کد و الگوهای کم‌نگه‌داری حیاتی است

## اصل معماری (قانون پایه — همیشه رعایت شود)
**وردپرس/ووکامرس = بک‌اند اصلی. Next.js = فرانت‌اند + لایه‌ی یکپارچه‌سازی سبک (BFF).**
- **منبع حقیقت داده، WooCommerce است:** products, categories, prices, inventory, orders, payments, coupons, customers. Next.js داده‌ی فروشگاه را *مالک* نیست.
- **در Next.js بک‌اند سنگین نساز:** نه دیتابیس جدا، نه Prisma، نه tRPC برای فروشگاه — مگر کاربر صریحاً بخواهد.
- **نقش Next.js فقط:** fetch امن از WooCommerce، reshape داده، cache/revalidate، metadata، sitemap، JSON-LD، UI.
- **کلیدهای WooCommerce فقط سمت سرور:** با `import "server-only"`؛ هرگز در Client Component یا `NEXT_PUBLIC_*`.
- **Route Handlerها فقط برای کار سبک:** webhook revalidation، proxy امن، validation، integration — نه منطق سنگین.
- **برای HMAC/crypto وبهوک، runtime باید Node باشد، نه Edge** (`export const runtime = "nodejs"`).
- **checkout/payment/order تا حد امکان با WooCommerce بماند**، نه بازسازی در Next.js.
- **cart/headless checkout:** اول روش اتصال به WooCommerce (Store API) مشخص شود، بعد پیاده‌سازی.
- **هدف:** وردپرس برای مدیریت فروشگاه، Next.js برای سرعت، SEO، UI و تجربه‌ی کاربری.

## نقشه‌ی مرجع‌ها
| فایل | محتوا |
|------|-------|
| `references/architecture.md` | اسکلت پروژه، ساختار پوشه، env validation، tooling |
| `references/typescript.md` | الگوهای TS، strictness، satisfies، discriminated unions، zod |
| `references/styling.md` | معماری Tailwind، توکن‌ها، CVA، @layer، RTL |
| `references/seo-performance.md` | metadata، JSON-LD، sitemap، OG، فونت بدون CLS، caching/ISR |
| `references/components.md` | الگوهای کامپوننت، هوک‌ها، لایه‌ی داده، API client |

## نحوه‌ی استفاده
هنگام هر کار کدنویسی فرانت‌اند دشت‌زاد، ابتدا فایل مرجع مرتبط را بخوان و الگوی
مناسب را پیاده کن. قانون‌های طلایی پایین این فایل، خلاصه‌ی تصمیم‌گیری سریع‌اند.

---

## وضعیت پیشرفت تحلیل
- [x] ۱. t3-oss/create-t3-app — اسکلت پروژه، env، TS strictness
- [x] ۲. leerob.io — SEO، metadata، sitemap، OG، Tailwind v4 @theme
- [x] ۳. shadcn-ui/ui — CVA، composition، cn()، توکن معنایی
- [x] ۴. Josh Comeau — طراحی هوک، lazy-load، useStickyState، CSS vars
- [x] ۵. Matt Pocock / ts-reset — unknown boundaries، satisfies، discriminated unions
- [x] ۶. vercel/commerce — JSON-LD، Server Actions سبد، useOptimistic، کلاینت ژنریک، webhook revalidate
- [x] ۷. tailwindlabs/tailwindcss.com — فونت بدون CLS، فید RSS، route groups

---

## قوانین طلایی
۱۵ قانون برتر بین‌مخزنی، رتبه‌بندی‌شده بر اساس ارزش برای دشت‌زاد:

1. **JSON-LD برای هر صفحه‌ی محصول/دسته بزن.** بزرگ‌ترین برد SEO؛ `Product` + `AggregateOffer` با `availability` و قیمت IRR. (`seo-performance.md` — vercel/commerce)
2. **هر داده‌ی WooCommerce را سرِ مرز با zod `.parse()` کن.** `res.json()` را `unknown` فرض کن (ts-reset)؛ schema تک‌منبع تایپ و اعتبارسنجی است. (`typescript.md`)
3. **هر fetch را با tag کش کن و با وبهوک `revalidateTag` تازه کن.** ستون فقرات کش روی VPS غیر-Vercel ما. (`components.md` — vercel/commerce)
4. **فونت IRANYekanX را با `next/font/local` (variable, `display:swap`) self-host کن.** صفر CLS، بدون CDN خارجی فیلترشدنی. (`seo-performance.md` — tailwindcss.com)
5. **پیش‌فرض Server Component؛ `"use client"` فقط برای جزیره‌ی تعاملی.** صفحه‌ی محصول سرور بماند، فقط دکمه/گالری کلاینت. (`components.md`)
6. **`generateMetadata` پویا + `cache()` روی تابع fetch.** متادیتا و بدنه یک fetch مشترک؛ `canonical` همیشه ست شود. (`seo-performance.md`)
7. **env را با t3-env + zod اعتبارسنجی کن و در `next.config` import کن.** بیلد بدون env معتبر نشکند. (`architecture.md`)
8. **یک کلاینت API ژنریک `wooFetch<T>()` + لایه‌ی `reshape`.** UI به شکل خام API وابسته نباشد؛ کاهش کد بزرگ. (`architecture.md`)
9. **CVA + `cn()` برای کامپوننت‌های variant.** دکمه/بَج/چیپ با `dz-*`؛ افزودن حالت = یک خط. (`styling.md`)
10. **توکن‌های `dz-*` را در `@theme` تیلویند v4 با کنوانسیون زوجی `X`/`X-foreground` تعریف کن.** تم تاریک رایگان، کنتراست تضمین‌شده. (`styling.md`)
11. **`tsconfig` سخت: `strict` + `noUncheckedIndexedAccess`.** ایندکس آرایه‌ی WooCommerce را مجبور به گارد می‌کند؛ `[0] ?? notFound()`. (`architecture.md`)
12. **`useOptimistic` + Server Action برای سبد.** UI فوری روی اتصال کند ایران؛ rollback خودکار. (`components.md`)
13. **lazy-load سنگین‌ها با `next/dynamic`/`import()`.** گالری، lightbox، چارت از باندل اولیه خارج → LCP بهتر. (`components.md`)
14. **`satisfies` + `as const` به‌جای annotation برای نگاشت‌ها.** `keyof typeof` نوع دقیق می‌دهد؛ discriminated union به‌جای چند boolean. (`typescript.md`)
15. **استریم با `<Suspense>` و `sizes` دقیق روی هر `next/image`.** بخش کند صفحه را بلاک نکن؛ نبود `sizes` رایج‌ترین خطای LCP است. (`seo-performance.md`)

> یادآور RTL: همیشه `dir="rtl" lang="fa"`، فاصله‌گذاری منطقی (`ms-*`/`me-*`)، و تست متن فارسی در OG/ImageResponse با فونت صریح.
