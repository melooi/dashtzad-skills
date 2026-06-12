# نمونه‌کدهای مرجع (Reference Implementations)

این پوشه پیاده‌سازی **واقعی و قابل‌کپی** الگوهای اسکیل `elite-code-patterns` برای استک دشت‌زاد است. این ریپو خودش اپ Next.js نیست؛ این فایل‌ها برای انتقال مستقیم به پروژه‌ی دشت‌زاد طراحی شده‌اند.

> ⚠️ **توجه:** این کدها reference هستند؛ قبل از production باید با نسخه Next.js، schema واقعی WooCommerce، tokenهای dz و مسیرهای پروژه تطبیق داده شوند.

## ساختار
```
examples/
  lib/woo/
    env.ts          # env تایپ‌سیف (t3-env + zod)
    schemas.ts      # zod schema محصول = تک‌منبع تایپ + اعتبارسنجی
    client.ts       # کلاینت ژنریک wooFetch + WOO_TAGS + server-only
    products.ts     # getProduct با cache() + reshape + getAllProductSlugs (pagination)
    money.ts        # تک‌منبع واحد پول: تومان نمایش / ریال(IRR) برای JSON-LD
    sanitize.ts     # پاک‌سازی HTML ووکامرس قبل از dangerouslySetInnerHTML (ضد XSS)
  app/
    product/[slug]/page.tsx   # صفحه‌ی محصول: generateMetadata + JSON-LD + Suspense + RTL
    sitemap.ts                # sitemap داینامیک موازی از WooCommerce
    api-revalidate-route.ts   # وبهوک revalidateTag با تأیید امضای HMAC (مقصد: app/api/revalidate/route.ts)
```

## وابستگی‌ها
`@t3-oss/env-nextjs`, `zod`, `isomorphic-dompurify` (sanitize)، و در صورت نیاز `class-variance-authority`/`clsx`/`tailwind-merge` برای کامپوننت‌ها.

## نکات انتقال به دشت‌زاد
- مسیرها در دشت‌زاد نسبی به alias (`@/lib/woo/...`) خواهند بود؛ اینجا برای استقلال، relative نوشته شده‌اند.
- توکن‌های `dz-*` (مثل `bg-dz-muted`, `text-dz-primary`, `rounded-dz`, `prose-dz`) باید در `@theme` تیلویند تعریف شوند — به `references/styling.md`.
- **واحد پول:** قیمت‌ها تومان ذخیره می‌شوند → نمایش تومان، ولی JSON-LD با `priceCurrency: "IRR"` و عدد **×۱۰** (تومان→ریال). همه از `money.ts` می‌آید (تک‌منبع). اگر واحد واقعی فرق داشت، فقط `STORED_UNIT` را عوض کن.
- **امنیت وبهوک:** route امضای `x-wc-webhook-signature` (HMAC-SHA256 با `WOO_WEBHOOK_SECRET`) را تأیید می‌کند؛ تاپیک از هدر `x-wc-webhook-topic` می‌آید. در ووکامرس secret وبهوک را برابر `WOO_WEBHOOK_SECRET` بگذار.
- **sanitize:** `product.description` قبل از رندر با `isomorphic-dompurify` پاک می‌شود (ضد XSS) — برای محتوای وردپرس الزامی است.
- **sitemap:** `getAllProductSlugs` روی صفحات pagination می‌کند (سقف ۱۰۰ آیتم/صفحه در ووکامرس). برای کاتالوگ خیلی بزرگ `generateSitemaps()`.
- این کدها با `noUncheckedIndexedAccess` و `strict` نوشته شده‌اند (گاردِ `[0]`).
