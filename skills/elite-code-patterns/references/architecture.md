# معماری پروژه و Tooling

الگوهای اسکلت پروژه، ساختار پوشه، اعتبارسنجی env و پیکربندی ابزارها.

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
> منبع: تحلیل خط‌به‌خط مخزن `t3-oss/create-t3-app` (پوشه‌ی `cli/template`).
