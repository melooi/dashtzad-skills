# معماری پروژه و Tooling

الگوهای اسکلت پروژه، ساختار پوشه، اعتبارسنجی env و پیکربندی ابزارها.

---

## اصل معماری دشت‌زاد (مرجع کامل)
**وردپرس/ووکامرس = بک‌اند اصلی. Next.js = فرانت‌اند + لایه‌ی یکپارچه‌سازی سبک (BFF).**
- منبع حقیقت داده WooCommerce است: products, categories, prices, inventory, orders, payments, coupons, customers. Next.js مالک داده‌ی فروشگاه نیست.
- در Next.js بک‌اند سنگین نساز: نه دیتابیس جدا، نه Prisma، نه tRPC برای فروشگاه — مگر کاربر صریحاً بخواهد.
- نقش Next.js فقط: fetch امن از WooCommerce، reshape، cache/revalidate، metadata، sitemap، JSON-LD، UI.
- کلیدهای WooCommerce فقط سمت سرور با `import "server-only"`؛ هرگز در Client Component یا `NEXT_PUBLIC_*`.
- Route Handlerها فقط برای کار سبک: webhook revalidation، proxy امن، validation، integration — نه منطق سنگین.
- برای HMAC/crypto وبهوک، runtime باید Node باشد نه Edge (`export const runtime = "nodejs"`).
- checkout/payment/order تا حد امکان با WooCommerce بماند، نه بازسازی در Next.js.
- cart/headless checkout: اول روش اتصال به WooCommerce (Store API) مشخص شود، بعد پیاده‌سازی.
- هدف: وردپرس برای مدیریت فروشگاه، Next.js برای سرعت، SEO، UI و تجربه‌ی کاربری.

---

## از t3-oss/create-t3-app (Theo Browne)

### الگو: اعتبارسنجی env تایپ‌سیف با t3-env + zod (تک‌منبع حقیقت)
**کد نمونه:**
```js
// src/env.js
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    WOO_API_URL: z.string().url(),
    WOO_CONSUMER_KEY: z.string().min(1),
    WOO_CONSUMER_SECRET: z.string().min(1),
  },
  client: {
    NEXT_PUBLIC_SITE_URL: z.string().url(),
  },
  // در edge runtime و کلاینت نمی‌توان process.env را destructure کرد — دستی می‌نویسیم
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    WOO_API_URL: process.env.WOO_API_URL,
    WOO_CONSUMER_KEY: process.env.WOO_CONSUMER_KEY,
    WOO_CONSUMER_SECRET: process.env.WOO_CONSUMER_SECRET,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  },
  skipValidation: !!process.env.SKIP_ENV_VALIDATION, // برای بیلد داکر
  emptyStringAsUndefined: true, // رشته‌ی خالی = undefined تا خطا بدهد
});
```
**چرا تمیز است:** اگر env اشتباه باشد، بیلد می‌شکند (fail-fast) نه در زمان اجرا؛ تایپ کامل `env.WOO_API_URL` در همه‌جا.
**در دشت‌زاد:** کلیدهای WooCommerce (consumer key/secret/url) و `NEXT_PUBLIC_SITE_URL` (برای canonical/sitemap) را اینجا تعریف کن؛ هرگز `process.env.X` خام نخوان.

### الگو: import کردن env در next.config برای اعتبارسنجی زمان بیلد
**کد نمونه:**
```js
// next.config.js  — اولین خط
import "./src/env.js"; // اجبار به اعتبارسنجی env قبل از بیلد
/** @type {import("next").NextConfig} */
const config = { reactStrictMode: true };
export default config;
```
**چرا تمیز است:** صرفِ import کردن env.js، اسکیمای zod را اجرا می‌کند؛ بیلد بدون env معتبر شروع نمی‌شود.
**در دشت‌زاد:** همین یک خط در `next.config` ما؛ به‌علاوه `images.remotePatterns` برای دامنه‌ی CDN تصاویر WooCommerce.

### الگو: tsconfig سخت‌گیرانه و مدرن
**کد نمونه (کلیدها):**
```jsonc
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,   // arr[i] => T | undefined  (جلوگیری از باگ runtime)
    "checkJs": true,
    "moduleDetection": "force",
    "isolatedModules": true,
    "verbatimModuleSyntax": true,       // import type صریح
    "moduleResolution": "Bundler",
    "target": "es2022",
    "noEmit": true,
    "paths": { "~/*": ["./src/*"] }     // alias مسیر
  }
}
```
**چرا تمیز است:** `noUncheckedIndexedAccess` یک کلاس کامل از باگ‌ها را در زمان کامپایل می‌گیرد؛ `verbatimModuleSyntax` خروجی import را شفاف می‌کند.
**در دشت‌زاد:** همین تنظیمات را بردار. به‌خصوص `noUncheckedIndexedAccess` چون داده‌ی WooCommerce (آرایه‌ی محصولات/واریِیشن‌ها) را زیاد ایندکس می‌زنیم. alias را `@/*` یا `~/*` انتخاب و ثابت نگه‌دار.

### الگو: ساختار پوشه‌ی src محور با src/app
**اسکلت:**
```
src/
  app/                  # روت‌های App Router
    _components/        # کامپوننت‌های مخصوص روت (پیشوند _ = از روتینگ مستثنا)
    api/                # route handlers
    layout.tsx
    page.tsx
  styles/globals.css
  env.js                # تک‌منبع env
  server/               # کد فقط-سرور (در دشت‌زاد: کلاینت WooCommerce)
  lib/ یا utils/        # توابع کمکی خالص
```
**چرا تمیز است:** پوشه‌های `_components` با پیشوند `_` از سیستم روتینگ Next مستثنا می‌شوند و کامپوننت‌ها را کنار روتِ مصرف‌کننده نگه می‌دارند (colocation).
**در دشت‌زاد:** `src/app/product/[slug]/_components/` برای اجزای صفحه‌ی محصول؛ `src/lib/woo/` برای کلاینت WooCommerce؛ `src/server/` با `import "server-only"` برای کلیدهای محرمانه.

### الگو: قرنطینه‌ی کد فقط-سرور با `server-only` و دیداپلیکیشن درخواست با `cache()`
**کد نمونه:**
```ts
import "server-only";        // اگر در کلاینت import شود، بیلد می‌شکند
import { cache } from "react";

// cache(): در طول یک رندر سرور، فراخوانی تکراری با همان آرگومان دیداپلیکیت می‌شود
export const getProduct = cache(async (slug: string) => {
  const res = await fetch(`${env.WOO_API_URL}/products?slug=${slug}`, {
    headers: { Authorization: wooAuthHeader() },
    next: { revalidate: 3600 },
  });
  return productSchema.parse((await res.json())[0]);
});
```
**چرا تمیز است:** `server-only` نشت کلید محرمانه به باندل کلاینت را غیرممکن می‌کند؛ `cache()` همان محصول را که هم در `generateMetadata` و هم در `page` لازم است، فقط یک‌بار fetch می‌کند.
**در دشت‌زاد:** الگوی استاندارد لایه‌ی داده‌ی WooCommerce ما — هر تابع fetch محصول/دسته را با `cache()` بپوش تا بین metadata و بدنه‌ی صفحه دوبار صدا نخورد.

### الگو: ESLint flat-config با type-checked rules
**کد نمونه (کلیدها):**
```js
export default tseslint.config(
  { ignores: [".next"] },
  ...compat.extends("next/core-web-vitals"),
  {
    files: ["**/*.ts", "**/*.tsx"],
    extends: [
      ...tseslint.configs.recommendedTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
    ],
    rules: {
      "@typescript-eslint/consistent-type-imports": ["warn",
        { prefer: "type-imports", fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-misused-promises": ["error",
        { checksVoidReturn: { attributes: false } }],
    },
  },
  { languageOptions: { parserOptions: { projectService: true } } },
);
```
**چرا تمیز است:** قوانین `recommendedTypeChecked` از اطلاعات تایپ استفاده می‌کنند (مثلاً Promise فراموش‌شده را می‌گیرند)؛ `next/core-web-vitals` مستقیماً به SEO/CWV کمک می‌کند.
**در دشت‌زاد:** همین config + `next/core-web-vitals` چون CWV اولویت ماست.

### الگو: مرتب‌سازی خودکار کلاس Tailwind با Prettier plugin
**کد نمونه:**
```js
// prettier.config.js
export default { plugins: ["prettier-plugin-tailwindcss"] };
```
**چرا تمیز است:** ترتیب کلاس‌ها یکدست می‌شود → diffهای تمیزتر، کاهش تعارض، خوانایی بهتر.
**در دشت‌زاد:** نصب کن؛ با کلاس‌های `dz-*` و RTL هم کار می‌کند چون فقط ترتیب را تغییر می‌دهد.

---

## از vercel/commerce

### الگو: کلاینت API ژنریک و تایپ‌شده (یک fetch مرکزی) ⭐
**کد نمونه:**
```ts
type ExtractVariables<T> = T extends { variables: object } ? T["variables"] : never;

export async function shopifyFetch<T>({ query, variables, headers }: {
  query: string; variables?: ExtractVariables<T>; headers?: HeadersInit;
}): Promise<{ status: number; body: T } | never> {
  try {
    const result = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Access-Token": key, ...headers },
      body: JSON.stringify({ ...(query && { query }), ...(variables && { variables }) }),
    });
    const body = await result.json();
    if (body.errors) throw body.errors[0];
    return { status: result.status, body };
  } catch (e) {
    if (isShopifyError(e)) throw { cause: e.cause, status: e.status, message: e.message, query };
    throw { error: e, query };
  }
}
```
**چرا تمیز است:** یک تابع، همه‌ی fetchها؛ تایپ ژنریک `<T>` ورودی و خروجی هر عملیات را به هم گره می‌زند (`ExtractVariables` متغیرها را از تایپ عملیات استخراج می‌کند)؛ هندل خطای متمرکز.
**در دشت‌زاد:** یک `wooFetch<T>()` مرکزی در `lib/woo/index.ts` بساز که auth و base URL و هندل خطا را یک‌جا دارد؛ هر تابع (`getProduct`, `getCategory`) فقط مسیر و تایپ خروجی می‌دهد. این «کاهش کد» بزرگ برای تک‌توسعه‌دهنده است.

### الگو: لایه‌ی reshape — جداسازی شکل API از مدل داخلی
**کد نمونه:**
```ts
const reshapeProduct = (product: ShopifyProduct, filterHidden = true) => { /* به Product داخلی */ };
const reshapeProducts = (products: ShopifyProduct[]) =>
  products.map(reshapeProduct).filter(Boolean);

export async function getProduct(handle: string): Promise<Product | undefined> {
  const res = await shopifyFetch<ShopifyProductOperation>({ query: getProductQuery, variables: { handle } });
  return reshapeProduct(res.body.data.product, false);   // شکل خام → مدل تمیز داخلی
}
```
**چرا تمیز است:** UI هرگز به شکل خام و عجیب API وابسته نیست؛ یک لایه‌ی reshape داده را به مدل تمیز داخلی تبدیل می‌کند → اگر API عوض شد فقط reshape را عوض می‌کنی.
**در دشت‌زاد:** پاسخ ووکامرس فیلدهای زیاد و تو‌در‌تو دارد. در reshape فقط فیلدهای لازم را به یک `Product` تخت و تمیز نگاشت کن (و همان‌جا با zod parse کن). UI با مدل تمیز کار می‌کند.

### الگو: caching اعلانی با `"use cache"` + cacheTag + cacheLife
**کد نمونه:**
```ts
export async function getProduct(handle: string): Promise<Product | undefined> {
  "use cache";
  cacheTag(TAGS.products);    // برچسب برای revalidate هدفمند
  cacheLife("days");          // طول عمر کش
  // ... fetch
}
```
**چرا تمیز است:** کش در سطح تابع و اعلانی است؛ `cacheTag` اجازه‌ی باطل‌سازی گروهی (با وبهوک) و `cacheLife` کنترل طول عمر را می‌دهد.
**در دشت‌زاد — تطبیق:** `"use cache"` تجربی است؛ معادل پایدار ما `fetch(url, { next: { revalidate, tags: [...] } })` است (به `components.md`). اصل مهم: هر داده را با یک **tag** کش کن تا وبهوک WooCommerce بتواند دقیقاً همان را باطل کند.

---

## از tailwindlabs/tailwindcss.com

### الگو: route group با `(group)` برای layout مشترک بدون سگمنت URL
**اسکلت:**
```
src/app/
  (docs)/            # پرانتز = در URL ظاهر نمی‌شود، فقط layout مشترک می‌دهد
    layout.tsx       # سایدبار/ناوبری مستندات
    docs/[slug]/page.tsx
  blog/
    [slug]/page.tsx
    api.ts           # لایه‌ی داده‌ی بلاگ (colocated)
  feeds/[format]/route.tsx
  api/og/route.tsx
```
**چرا تمیز است:** `(docs)` اجازه می‌دهد بخشی از سایت layout و context مشترک داشته باشد بدون اینکه به URL یک سگمنت `/docs-group/` اضافه شود؛ لایه‌ی داده (`api.ts`) کنار روتِ مصرف‌کننده می‌نشیند.
**در دشت‌زاد:** از route group برای جداکردن نواحی با چیدمان متفاوت استفاده کن — مثلاً `(shop)` (هدر+فیلتر فروشگاهی) و `(content)` (بلاگ/راهنما) و `(account)` (داشبورد کاربر) — بدون آلوده‌کردن URLها. برای SEO، URL تمیز محصول `/product/[slug]` دست‌نخورده می‌ماند.

### الگو: helper کوچک `nonNullable` برای فیلتر تایپ‌سیف
**کد نمونه:**
```ts
export function nonNullable<T>(value: T): value is NonNullable<T> {
  return value !== null && value !== undefined;
}
// posts.filter(nonNullable)  → نوع NonNullable برمی‌گردد
```
**چرا تمیز است:** type predicate باعث می‌شود خروجی filter به‌درستی نوع غیر-null بگیرد (مکمل `.filter(Boolean)` از ts-reset).
**در دشت‌زاد:** در `lib/utils.ts` بگذار و هنگام پاک‌سازی آرایه‌های احتمالاً null از WooCommerce استفاده کن.

---
> منبع: تحلیل `t3-oss/create-t3-app`، `vercel/commerce` (`lib/shopify`)، و `tailwindlabs/tailwindcss.com`.
