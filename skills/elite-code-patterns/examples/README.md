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
    products.ts     # getProduct با cache() + reshape + getAllProductSlugs
  app/
    product/[slug]/page.tsx   # صفحه‌ی محصول: generateMetadata + JSON-LD + Suspense + RTL
    sitemap.ts                # sitemap داینامیک موازی از WooCommerce
    api-revalidate-route.ts   # وبهوک revalidateTag (مقصد واقعی: app/api/revalidate/route.ts)
```

## نکات انتقال به دشت‌زاد
- مسیرها در دشت‌زاد نسبی به alias (`@/lib/woo/...`) خواهند بود؛ اینجا برای استقلال، relative نوشته شده‌اند.
- توکن‌های `dz-*` (مثل `bg-dz-muted`, `text-dz-primary`, `rounded-dz`, `prose-dz`) باید در `@theme` تیلویند تعریف شوند — به `references/styling.md`.
- `priceCurrency: "IRR"` در JSON-LD؛ نمایش با `Intl.NumberFormat("fa-IR")`.
- وبهوک‌های WooCommerce (`product.updated`/`deleted`) را به `/api/revalidate?secret=...&type=product` وصل کن.
- این کدها با `noUncheckedIndexedAccess` و `strict` نوشته شده‌اند (گاردِ `[0]`).
