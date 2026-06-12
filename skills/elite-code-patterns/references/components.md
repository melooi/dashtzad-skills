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

## از shadcn-ui/ui

### الگو: `asChild` با Slot — پلی‌مورفیسم بدون wrapper اضافه
**کد نمونه:**
```tsx
import { Slot } from "radix-ui";
function Button({ asChild = false, className, variant, size, ...props }:
  React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
// استفاده: دکمه که در واقع یک لینک است (بدون <button><a> تو در تو)
<Button asChild><Link href="/cart">سبد خرید</Link></Button>
```
**چرا تمیز است:** `asChild` props و کلاس‌ها را روی فرزند merge می‌کند → یک کامپوننت هم می‌تواند `<button>` و هم `<a>` باشد بدون DOM اضافه و بدون شکستن semantics/SEO.
**در دشت‌زاد:** دکمه‌های CTA که باید لینک باشند (مثلاً «مشاهده محصول») را با `asChild` + `next/Link` بساز تا هم استایل دکمه و هم پیش‌واکشی لینک را داشته باشی.

### الگو: کامپوننت مرکب (compound) به‌جای props انبوه
**کد نمونه:**
```tsx
function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card" className={cn("flex flex-col gap-6 rounded-xl border bg-card py-6", className)} {...props} />;
}
function CardHeader(props) { return <div data-slot="card-header" .../> }
function CardTitle(props)  { return <div data-slot="card-title" .../> }
// ... CardDescription, CardAction, CardContent, CardFooter
export { Card, CardHeader, CardTitle, CardAction, CardContent, CardFooter };
```
استفاده: `<Card><CardHeader><CardTitle>...</CardTitle></CardHeader><CardContent>...</CardContent></Card>`
**چرا تمیز است:** به‌جای یک کامپوننت با ۱۵ prop (`title`, `footer`, `headerAction`...)، ترکیب‌پذیری می‌دهد؛ هر بخش جای خودش و قابل حذف/جابه‌جایی است.
**در دشت‌زاد:** `ProductCard` را مرکب بساز (`ProductCard`, `ProductCard.Image`, `ProductCard.Price`, `ProductCard.AddToCart`) تا در گرید، اسلایدر و صفحه‌ی دسته با چینش‌های مختلف بازاستفاده شود.

### الگو: `React.ComponentProps<"tag">` به‌جای تعریف دستی props
**کد نمونه:**
```tsx
function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn("...", className)} {...props} />;
}
```
**چرا تمیز است:** همه‌ی propهای بومیِ تگ (`onChange`, `placeholder`, `aria-*`, ...) خودکار تایپ می‌شوند و spread می‌شوند → صفر تعریف دستی، صفر prop گمشده، دسترسی‌پذیری حفظ می‌شود.
**در دشت‌زاد:** پایه‌ی همه‌ی کامپوننت‌های فرم ما (input جستجو، فیلد چک‌اوت). `aria-*` و `dir` خودکار پاس می‌شوند که برای RTL و دسترسی‌پذیری مهم است.

### الگو: `data-slot` به‌عنوان قلاب استایل و هدف‌گیری
**کد نمونه:**
```tsx
<div data-slot="card-header" className="... has-data-[slot=card-action]:grid-cols-[1fr_auto]" />
```
**چرا تمیز است:** هر بخش یک `data-slot` پایدار دارد؛ والد می‌تواند بر اساس حضور یک slot فرزند چیدمان را تغییر دهد (`has-data-[slot=...]`) بدون state یا prop.
**در دشت‌زاد:** برای هدف‌گیری بخش‌های کارت محصول در استایل و تست (E2E با selectorهای پایدار) به‌جای کلاس‌های شکننده.

---

## از Josh Comeau (use-sound + مقالات)

### الگو: API هوک شبیه useState — تاپل [action, controls]
**کد نمونه:**
```ts
const [play, { stop, pause, sound, duration }] = useSound(src, { volume: 1 });
// تعریف:
const returnedValue: ReturnedValue = [play, { sound, stop, pause, duration }];
return returnedValue;
```
**چرا تمیز است:** عنصر اول تاپل اکشن اصلی (مثل setter در useState) و عنصر دوم آبجکت کنترل‌های ثانویه است → API آشنا، قابل‌نام‌گذاری در محل مصرف، و توسعه‌پذیر بدون شکستن امضای موجود.
**در دشت‌زاد:** هوک‌های ما را همین‌شکل طراحی کن، مثلاً `const [addToCart, { isPending, error }] = useAddToCart(productId)`.

### الگو: lazy-load وابستگی سنگین داخل هوک (انضباط باندل)
**کد نمونه:**
```ts
useOnMount(() => {
  import('howler').then((mod) => {        // فقط بعد از mount، نه در باندل اولیه
    HowlConstructor.current = mod.Howl ?? mod.default.Howl;
    // ...
  });
});
// useOnMount صرفاً: useEffect(callback, [])
```
**چرا تمیز است:** کتابخانه‌ی سنگین (صوت) از باندل اولیه خارج می‌شود و فقط هنگام نیاز سمت کلاینت لود می‌شود → JS اولیه‌ی کمتر، LCP بهتر.
**در دشت‌زاد:** هر کتابخانه‌ی سنگین و غیرحیاتی برای رندر اولیه (اسلایدر، lightbox گالری، چارت، ادیتور نظر) را با `import()` پویا یا `next/dynamic` با `ssr:false` لود کن — مستقیماً به CWV کمک می‌کند.

### الگو: options با مقادیر پیش‌فرض + `...delegated` برای pass-through
**کد نمونه:**
```ts
function useSound(src, { volume = 1, playbackRate = 1, soundEnabled = true, ...delegated } = {}) {
  new Howl({ src, volume, rate: playbackRate, ...delegated }); // بقیه‌ی گزینه‌ها بدون تغییر عبور می‌کنند
}
```
**چرا تمیز است:** مقادیر پیش‌فرض در destructuring (نه if جداگانه)؛ `...delegated` گزینه‌های ناشناخته را بدون تعریف صریح به لایه‌ی زیرین می‌رساند → API کم‌نگه‌داری.
**در دشت‌زاد:** برای هوک‌های fetch (مثلاً پاس‌دادن گزینه‌های `next: { revalidate }` به fetch) از همین الگو استفاده کن.

### الگو: useStickyState — state ماندگار در localStorage
**کد نمونه:**
```tsx
function useStickyState<T>(defaultValue: T, key: string) {
  const [value, setValue] = React.useState<T>(() => {        // lazy initializer
    if (typeof window === 'undefined') return defaultValue;  // امن برای SSR
    const stored = window.localStorage.getItem(key);
    return stored !== null ? (JSON.parse(stored) as T) : defaultValue;
  });
  React.useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));  // sync روی هر تغییر
  }, [key, value]);
  return [value, setValue] as const;
}
```
**چرا تمیز است:** دقیقاً مثل `useState` کار می‌کند ولی خودکار از localStorage بازیابی و در آن ذخیره می‌کند؛ initializer تنبل از خواندن localStorage در هر رندر جلوگیری می‌کند؛ گارد `window` برای SSR امن است.
**در دشت‌زاد:** برای سبد خرید مهمان (قبل از لاگین)، آخرین محصولات بازدیدشده، و ترجیح نمایش (گرید/لیست). گارد `typeof window` در Next App Router با Server Components حیاتی است.
> منبع: https://www.joshwcomeau.com/snippets/react-hooks/use-sticky-state/

---

## از vercel/commerce (الگوهای سبد و داده — عمیق)

### الگو: Server Action برای موتیشن سبد + `revalidateTag` ⭐
**کد نمونه:**
```ts
"use server";
export async function addItem(prevState: any, selectedVariantId: string | undefined) {
  if (!selectedVariantId) return "خطا در افزودن به سبد";
  try {
    await addToCart([{ merchandiseId: selectedVariantId, quantity: 1 }]);
    revalidateTag(TAGS.cart);          // فقط کش سبد باطل می‌شود
  } catch (e) {
    return "خطا در افزودن به سبد";       // پیام خطا برمی‌گردد نه throw
  }
}
```
**چرا تمیز است:** موتیشن روی سرور اجرا می‌شود (بدون API route دستی، بدون کلید لو رفته)؛ خطا به‌صورت مقدار بازگشتی مدیریت می‌شود نه استثنا؛ `revalidateTag` فقط کش مرتبط را تازه می‌کند.
**در دشت‌زاد:** عملیات سبد (افزودن/حذف/تغییر تعداد) را Server Action کن که WooCommerce Store API را صدا می‌زند؛ بعد `revalidateTag('cart')`. کلید مصرف‌کننده هرگز به کلاینت نمی‌رود.

### الگو: `useActionState` برای اتصال فرم به Server Action
**کد نمونه:**
```tsx
"use client";
import { useActionState } from "react";
export function AddToCart({ product }) {
  const [message, formAction] = useActionState(addItem, null);
  return (
    <form action={formAction}>
      <input type="hidden" name="variantId" value={selectedVariantId} />
      <SubmitButton availableForSale={product.availableForSale} />
      <p aria-live="polite" className="sr-only">{message}</p>
    </form>
  );
}
```
**چرا تمیز است:** فرم بدون `onSubmit` دستی و بدون مدیریت state بارگذاری به action وصل می‌شود؛ `message` خطای برگشتی را نشان می‌دهد؛ `aria-live` برای دسترسی‌پذیری.
**در دشت‌زاد:** فرم‌های افزودن به سبد، اعمال کد تخفیف، و خبرنامه را با `useActionState` بساز؛ `aria-live` فارسی برای screen readerها.

### الگو: به‌روزرسانی خوش‌بینانه‌ی سبد با `useOptimistic` ⭐
**کد نمونه:**
```tsx
const [optimisticCart, updateOptimisticCart] = useOptimistic(cart, cartReducer);
const updateCartItem = (merchandiseId, updateType) =>
  updateOptimisticCart({ merchandiseId, updateType });   // UI فوراً عوض می‌شود
// cartReducer حالت جدید سبد را قبل از پاسخ سرور محاسبه می‌کند
```
**چرا تمیز است:** کاربر بلافاصله تغییر تعداد/حذف را می‌بیند (بدون انتظار شبکه)؛ اگر سرور خطا دهد، React خودکار به حالت قبل برمی‌گردد.
**در دشت‌زاد:** برای تجربه‌ی سریع سبد روی اتصال‌های کند ایران بسیار ارزشمند است — تغییر تعداد و حذف آیتم را خوش‌بینانه کن.

### الگو: webhook → revalidateTag برای تازه‌سازی کش (جایگزین ISR وندور-لاک)
**کد نمونه:**
```ts
export async function revalidate(req: NextRequest): Promise<NextResponse> {
  const topic = (await headers()).get("x-shopify-topic") || "unknown";
  const secret = req.nextUrl.searchParams.get("secret");
  if (secret !== process.env.REVALIDATION_SECRET)            // اعتبارسنجی امنیتی
    return NextResponse.json({ status: 401 });
  if (productWebhooks.includes(topic)) revalidateTag(TAGS.products);
  return NextResponse.json({ status: 200, revalidated: true, now: Date.now() });
}
```
**چرا تمیز است:** به‌جای revalidate زمان‌بندی‌شده‌ی کور، فقط وقتی محصول واقعاً تغییر کند کش باطل می‌شود؛ همیشه ۲۰۰ برمی‌گرداند تا وندور retry نکند.
**در دشت‌زاد — کلیدی برای VPS:** چون روی Vercel نیستیم، این الگو ستون فقرات تازه‌سازی ماست. یک route در `app/api/revalidate/route.ts` بساز و وبهوک‌های WooCommerce (`product.updated`, `product.deleted`) را به آن وصل کن.

> 🔒 **امنیت — فقط secret در query کافی نیست:** secret داخل URL در لاگ‌ها/پروکسی/Referer نشت می‌کند. WooCommerce هر وبهوک را با **HMAC-SHA256** امضا می‌کند و در هدر `x-wc-webhook-signature` (base64) می‌فرستد. بدنه‌ی **خام** را با `await req.text()` بخوان، HMAC را با `WOO_WEBHOOK_SECRET` بساز و با `crypto.timingSafeEqual` مقایسه کن (ضد timing attack). تاپیک را از هدر `x-wc-webhook-topic` بگیر. (نمونه: `examples/app/api-revalidate-route.ts`.)
```ts
const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest("base64");
const a = Buffer.from(expected), b = Buffer.from(signature ?? "");
const ok = a.length === b.length && timingSafeEqual(a, b);
```

---
> منبع: تحلیل `t3-oss/create-t3-app`، `leerob.io`، `shadcn-ui/ui`، `joshwcomeau/use-sound`، `vercel/commerce`.
