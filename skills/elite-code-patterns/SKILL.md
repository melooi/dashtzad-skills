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
- [ ] ۷. tailwindlabs/tailwindcss.com — سایت محتوامحور SEO

---

## قوانین طلایی
> این بخش پس از تحلیل همه‌ی مخازن، با ۱۵ قانون برتر بین‌مخزنی تکمیل می‌شود.
