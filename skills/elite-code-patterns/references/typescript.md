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

## از Matt Pocock — ts-reset + الگوهای کلیدی

### الگو: `JSON.parse` و `res.json()` باید `unknown` برگردانند (نه any)
**کد نمونه (ts-reset):**
```ts
// با ts-reset، این تعاریف جایگزین می‌شوند:
interface JSON  { parse(text: string, reviver?: ...): unknown; }
interface Body  { json(): Promise<unknown>; }

// نتیجه در کد ما:
const data: unknown = await res.json();       // دیگر any نیست
const product = productSchema.parse(data);     // مجبوری اعتبارسنجی کنی
```
**چرا تمیز است:** به‌صورت پیش‌فرض `res.json()` در TS مقدار `any` می‌دهد که سیستم تایپ را دور می‌زند. `unknown` تو را مجبور می‌کند قبل از استفاده، داده را با zod parse کنی → باگ‌های مرز شبکه گرفته می‌شوند.
**در دشت‌زاد:** `@total-typescript/ts-reset` را نصب کن (یک خط `import "@total-typescript/ts-reset"`)؛ این دقیقاً با لایه‌ی WooCommerce ما هم‌راستاست — هر پاسخ API به‌اجبار از مرز zod رد می‌شود.

### الگو: `.filter(Boolean)` با narrowing درست
**کد نمونه:**
```ts
type NonFalsy<T> = T extends false | 0 | "" | null | undefined | 0n ? never : T;
// با ts-reset:
const slugs: string[] = products
  .map((p) => p.slug)            // (string | undefined)[]
  .filter(Boolean);             // string[]  ← بدون نیاز به assertion
```
**چرا تمیز است:** بدون ts-reset، `.filter(Boolean)` نوع را باریک نمی‌کند و باید `as string[]` بزنی. با آن، حذف falsy واقعاً در تایپ منعکس می‌شود.
**در دشت‌زاد:** هنگام استخراج مقادیر اختیاری از پاسخ WooCommerce (مثل تصاویر/اتریبیوت‌های احتمالاً خالی) دیگر assertion دستی لازم نیست.

### الگو: `satisfies` به‌جای annotation برای حفظ inference
**کد نمونه:**
```ts
// بد: annotation، نوع دقیق را از بین می‌برد و readonly را می‌شکند
const config: Record<string, string> = { primary: "#0a0" };
// خوب: satisfies — هم چک می‌کند هم نوع دقیق را نگه می‌دارد
const sortOptions = {
  newest:    { label: "جدیدترین", orderby: "date" },
  cheapest:  { label: "ارزان‌ترین", orderby: "price", order: "asc" },
  expensive: { label: "گران‌ترین", orderby: "price", order: "desc" },
} satisfies Record<string, { label: string; orderby: string; order?: "asc" | "desc" }>;
type SortKey = keyof typeof sortOptions;   // "newest" | "cheapest" | "expensive"
```
**چرا تمیز است:** `satisfies` صحت ساختار را بررسی می‌کند ولی نوع باریک و دقیق (کلیدهای واقعی) را حفظ می‌کند — برخلاف annotation که همه را به نوع عام پهن می‌کند.
**در دشت‌زاد:** برای نگاشت‌های گزینه‌ی مرتب‌سازی/فیلتر، نگاشت وضعیت سفارش، و پیکربندی، از `satisfies` استفاده کن تا `keyof typeof` نوع دقیق بدهد.
> منبع: https://www.totaltypescript.com/

### الگو: discriminated union به‌جای boolean flagهای چندگانه
**کد نمونه:**
```ts
type ProductState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; product: Product };

function render(s: ProductState) {
  switch (s.status) {
    case "loading": return <Spinner />;
    case "error":   return <Error msg={s.message} />;   // message فقط اینجا در دسترس است
    case "success": return <Detail product={s.product} />;
  }
}
```
**چرا تمیز است:** به‌جای `isLoading`, `isError`, `data?` که حالت‌های ناممکن می‌سازند، فیلد discriminant (`status`) تضمین می‌کند فقط داده‌ی مرتبط با هر حالت در دسترس باشد؛ کامپایلر exhaustiveness را چک می‌کند.
**در دشت‌زاد:** برای وضعیت fetch محصول، وضعیت پرداخت، و وضعیت موجودی به‌جای چند boolean. حالت‌های غیرممکن (مثلاً هم‌زمان loading و success) را غیرقابل‌بیان می‌کند.
> منبع: https://www.totaltypescript.com/books/total-typescript-essentials/unions-literals-and-narrowing

### الگو: `as const` برای استخراج union از داده
**کد نمونه:**
```ts
const STOCK_STATUSES = ["instock", "outofstock", "onbackorder"] as const;
type StockStatus = (typeof STOCK_STATUSES)[number]; // "instock" | "outofstock" | "onbackorder"
```
**چرا تمیز است:** یک آرایه‌ی واقعی (قابل استفاده در runtime برای map/iterate) و نوع union از همان مشتق می‌شود → تک‌منبع، بدون تکرار.
**در دشت‌زاد:** برای ثابت‌های دامنه (وضعیت موجودی، روش‌های ارسال، درگاه‌های پرداخت) که هم در UI map می‌شوند هم باید تایپ شوند.

---
> منبع: تحلیل `total-typescript/ts-reset` + مقالات totaltypescript.com (Matt Pocock).
