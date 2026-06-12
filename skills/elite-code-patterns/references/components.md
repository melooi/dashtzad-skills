# الگوهای کامپوننت، هوک و لایه‌ی داده

تصمیم Server/Client، الگوهای fetch، caching، mutation و هوک‌های عمومی.

---

## از t3-oss/create-t3-app

### الگو: مرز Server/Client — `"use client"` فقط برای جزیره‌ی تعاملی
**کد نمونه:**
```tsx
"use client";                       // فقط این کامپوننت کلاینت است
import { useState } from "react";

export function LatestPost() {
  const [name, setName] = useState("");
  // ...فرم تعاملی
}
```
صفحه و layout بدون `"use client"` می‌مانند (Server Component پیش‌فرض) و فقط جزیره‌ی فرم را import می‌کنند.
**چرا تمیز است:** فقط کد تعاملی به کلاینت می‌رود؛ بقیه روی سرور رندر می‌شود → JS کمتر، FCP/LCP بهتر.
**در دشت‌زاد:** صفحه‌ی محصول را Server Component نگه‌دار (برای SEO و metadata)؛ فقط دکمه‌ی «افزودن به سبد»، گالری تصویر، و انتخاب واریِیشن را به کامپوننت‌های `"use client"` جدا کن.

### الگو: لایه‌ی داده با `cache()` + `revalidate` (ISR)
**کد نمونه:**
```ts
import "server-only";
import { cache } from "react";

export const getProduct = cache(async (slug: string): Promise<Product> => {
  const res = await fetch(`${env.WOO_API_URL}/products?slug=${slug}`, {
    headers: { Authorization: wooAuthHeader() },
    next: { revalidate: 3600, tags: [`product:${slug}`] },
  });
  if (!res.ok) throw new Error("WOO fetch failed");
  const data = z.array(productSchema).parse(await res.json());
  return data[0] ?? notFound();
});
```
**چرا تمیز است:** `cache()` درخواست تکراری در یک رندر را حذف می‌کند؛ `next.revalidate` کش HTTP/ISR می‌دهد؛ `tags` امکان revalidate هدفمند با وبهوک WooCommerce را فراهم می‌کند.
**در دشت‌زاد:** الگوی پایه‌ی همه‌ی fetchها. روی VPS ایرانی (نه Vercel) از `revalidateTag` در یک route handler که وبهوک WooCommerce صدایش می‌زند استفاده کن تا کش محصول پس از تغییر قیمت/موجودی تازه شود.

### الگو: کلاینت دیتا با staleTime پیش‌فرض و serialize امن
**کد نمونه:**
```ts
new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30 * 1000 }, // جلوگیری از refetch فوری بعد از SSR
  },
});
```
**چرا تمیز است:** `staleTime > 0` از دوباره‌گرفتن بلافاصله‌ی داده‌ی هیدریت‌شده جلوگیری می‌کند → درخواست شبکه‌ی کمتر.
**در دشت‌زاد:** اگر برای سبد/جستجوی زنده از React Query استفاده کردیم، `staleTime` پیش‌فرض بگذار؛ برای داده‌ی محصول که از Server Component می‌آید نیازی نیست.

### الگو: mutation با invalidate و ریست state
**کد نمونه:**
```tsx
const utils = api.useUtils();
const createPost = api.post.create.useMutation({
  onSuccess: async () => {
    await utils.post.invalidate(); // کش مرتبط را باطل کن
    setName("");                    // فرم را ریست کن
  },
});
```
**چرا تمیز است:** پس از تغییر داده، فقط کشِ مرتبط باطل می‌شود و UI خودکار تازه می‌شود — بدون مدیریت دستی state.
**در دشت‌زاد:** برای عملیات سبد خرید (افزودن/حذف آیتم) همین الگو: بعد از موفقیت، کش سبد را invalidate کن.

---

## از leerob.io (Lee Robinson)

### الگو: نگاشت کامپوننت MDX با تایپ سراسری و props به‌ارث‌رسیده
**کد نمونه:**
```tsx
import { ComponentPropsWithoutRef } from 'react';
type HeadingProps = ComponentPropsWithoutRef<'h1'>;   // همه‌ی propهای <h1> + تایپ‌شده

const components = {
  h1: (props: HeadingProps) => <h1 className="font-medium pt-12" {...props} />,
  p:  (props: ComponentPropsWithoutRef<'p'>) => <p className="leading-snug" {...props} />,
  // ...
};

declare global {
  type MDXProvidedComponents = typeof components;   // تایپ از خودِ آبجکت مشتق می‌شود
}
export function useMDXComponents(): MDXProvidedComponents { return components; }
```
**چرا تمیز است:** `ComponentPropsWithoutRef<'h1'>` تایپ کامل تگ بومی را می‌دهد (بدون تعریف دستی)؛ `typeof components` تایپ را از مقدار مشتق می‌کند → صفر تکرار. استایل‌دهی یک‌جا و متمرکز برای کل محتوای MDX.
**در دشت‌زاد:** برای رندر توضیحات محصول/مقالات بلاگ که از WooCommerce به‌صورت محتوای غنی می‌آیند، یک نگاشت `components` مرکزی با کلاس‌های `dz-*` بساز تا تایپوگرافی کل سایت یکدست بماند.

---
> منبع: تحلیل `t3-oss/create-t3-app` و `leerob.io`. الگوهای CVA/variant در `styling.md`؛ هوک‌های عمومی (Josh Comeau) و الگوهای عمیق سبد/محصول (vercel/commerce) در ادامه تکمیل می‌شوند.
