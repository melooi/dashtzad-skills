# الگوهای TypeScript

strictness، satisfies، discriminated unions، inference، و zod به‌عنوان تک‌منبع حقیقت.

---

## از t3-oss/create-t3-app

### الگو: zod schema به‌عنوان تک‌منبع تایپ + اعتبارسنجی runtime
**کد نمونه:**
```ts
import { z } from "zod";

const productSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  price: z.string(),               // WooCommerce قیمت را رشته می‌دهد
  stock_status: z.enum(["instock", "outofstock", "onbackorder"]),
  images: z.array(z.object({ src: z.string().url(), alt: z.string() })),
});
export type Product = z.infer<typeof productSchema>; // تایپ از schema مشتق می‌شود
```
**چرا تمیز است:** یک تعریف، هم تایپ کامپایل‌تایم (`z.infer`) و هم اعتبارسنجی runtime می‌دهد؛ داده‌ی ناهمخوان WooCommerce سرِ مرز گرفته می‌شود نه در عمق UI.
**در دشت‌زاد:** برای هر موجودیت WooCommerce (Product، Category، Order) یک schema بنویس و در لایه‌ی fetch `.parse()` کن؛ هرگز تایپ دستیِ موازی ننویس.

### الگو: `noUncheckedIndexedAccess` و کاندیشنال env
**کد نمونه:**
```ts
// با noUncheckedIndexedAccess، نوعِ products[0] برابر Product | undefined است
const first = products[0];
if (!first) notFound();  // اجبار به هندل کردن حالت خالی

// env کاندیشنال بر اساس محیط:
AUTH_SECRET: process.env.NODE_ENV === "production"
  ? z.string()
  : z.string().optional(),
```
**چرا تمیز است:** کامپایلر مجبورت می‌کند حالت «آرایه‌ی خالی» را هندل کنی — دقیقاً جایی که WooCommerce ممکن است آرایه‌ی خالی برگرداند.
**در دشت‌زاد:** هنگام گرفتن محصول با slug (که آرایه برمی‌گردد)، `[0]` را همیشه گارد کن و در نبودش `notFound()` بزن (هم UX هم SEO 404 درست).

### الگو: `import type` صریح با verbatimModuleSyntax
**کد نمونه:**
```ts
import { type Metadata } from "next";
import { type AppRouter } from "~/server/api/root";
```
**چرا تمیز است:** importهای فقط-تایپ در خروجی حذف می‌شوند → باندل تمیزتر و شفافیت کامل درباره‌ی اینکه چه چیزی runtime است.
**در دشت‌زاد:** ESLint با `consistent-type-imports` این را خودکار fix می‌کند؛ روشن نگه‌دار.

### اصل: اعتبارسنجی روی «مرز شبکه» و APIهای خارجی
Theo تأکید می‌کند typesafety باید **سرِ مرزها** (دیتابیس، شبکه، API خارجی) با zod اعمال شود نه فقط داخل کد. همچنین فلسفه‌ی T3: هیچ کتابخانه‌ای را پیش‌دستانه اضافه نکن؛ هر افزودنی باید مشکلی مشخص را حل کند (minimalism).
**در دشت‌زاد:** WooCommerce یک API خارجی است — `.parse()` zod روی هر پاسخ، خط دفاعی اصلی ماست. کتابخانه‌ی state/UI را فقط وقتی نیاز واقعی شد اضافه کن.
> منبع: https://create.t3.gg/en/usage/typescript و https://create.t3.gg/en/why

---
> منبع: تحلیل `t3-oss/create-t3-app`. بخش‌های satisfies / discriminated unions / ts-reset پس از تحلیل مخزن Matt Pocock تکمیل می‌شود.
