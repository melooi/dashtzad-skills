# معماری Tailwind و CSS

توکن‌های theme.extend، CVA، @layer، مرتب‌سازی کلاس، RTL و فونت.

---

## از t3-oss/create-t3-app

### الگو: کلاس‌های Tailwind به‌جای CSS سفارشی + فونت متغیر CSS
**کد نمونه:**
```tsx
const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
// در html:
<html lang="en" className={`${geist.variable}`}>
// در tailwind config، fontFamily.sans به var(--font-geist-sans) نگاشت می‌شود
```
**چرا تمیز است:** فونت به‌صورت CSS variable تزریق می‌شود؛ Tailwind آن را به‌عنوان توکن استفاده می‌کند → بدون CLS و بدون CSS دستی.
**در دشت‌زاد:** با `next/font/local` فونت IRANYekanX را به `--font-iranyekan` نگاشت کن و `dir="rtl" lang="fa"` روی `<html>` بگذار؛ در `tailwind.config` این متغیر را به `theme.extend.fontFamily.sans` بده. (جزئیات بارگذاری فونت بدون CLS در `seo-performance.md`.)

### الگو: globals.css حداقلی + box-sizing سراسری
**کد نمونه:**
```css
* { box-sizing: border-box; }
a { color: inherit; text-decoration: none; }
```
**چرا تمیز است:** CSS سراسری را حداقل نگه می‌دارد و بقیه را به utilityها می‌سپارد → کنترل از خود کامپوننت.
**در دشت‌زاد:** در `@layer base` پایه‌ی rem را تنظیم کن (`html { font-size: 62.5% }` برای پایه‌ی ۱۰px) و فونت/جهت RTL پیش‌فرض را اینجا بگذار.

### الگو: container و کلاس‌های ریسپانسیو موبایل-اول
**کد نمونه:**
```tsx
<div className="container flex flex-col items-center gap-12 px-4 py-16">
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-8">
```
**چرا تمیز است:** پیش‌فرض موبایل، بریک‌پوینت‌ها افزایشی (`sm:`/`md:`) → کد کمتر و ریسپانسیو پیش‌بینی‌پذیر.
**در دشت‌زاد:** در RTL همین کلاس‌ها کار می‌کنند؛ برای فاصله‌گذاری جهت‌دار از `ms-*`/`me-*` (logical) به‌جای `ml-*`/`mr-*` استفاده کن تا با راست‌به‌چپ سازگار بماند.

---

## از leerob.io (Lee Robinson)

### الگو: پیکربندی CSS-first تیلویند v4 با `@theme` (بدون tailwind.config.js)
**کد نمونه:**
```css
/* app/globals.css */
@import 'tailwindcss';

@theme {
  --font-family-sans: 'Inter', sans-serif;
  /* هر توکن اینجا خودکار به یک utility و یک CSS variable تبدیل می‌شود */
}
```
**چرا تمیز است:** در تیلویند v4 دیگر فایل JS کانفیگ لازم نیست؛ توکن‌ها مستقیم در CSS تعریف می‌شوند و هم به‌صورت utility و هم `var(--...)` در دسترس‌اند → یک منبع، صفر هماهنگی JS↔CSS.
**در دشت‌زاد:** توکن‌های `dz-*` را در `@theme` تعریف کن:
```css
@theme {
  --font-family-sans: 'IRANYekanX', sans-serif;
  --color-dz-primary: #...;        /* → کلاس bg-dz-primary, text-dz-primary */
  --color-dz-accent: #...;
  --radius-dz: 1.2rem;
}
```
این جایگزین تمیزِ `theme.extend` قدیمی است و با پایه‌ی rem ۱۰px ما سازگار است.

### الگو: ریست appearance روی input موبایل
**کد نمونه:**
```css
input[type='text'], input[type='email'] {
  -webkit-appearance: none; appearance: none;   /* حذف سایه/استایل پیش‌فرض سافاری iOS */
}
```
**چرا تمیز است:** فرم‌ها در iOS ظاهر یکدست پیدا می‌کنند بدون سایه‌ی ناخواسته.
**در دشت‌زاد:** برای فیلدهای جستجو، فرم سبد و چک‌اوت اعمال کن (کاربران ایرانی زیاد موبایل/iOS).

---

## از shadcn-ui/ui

### الگو: کامپوننت variant با CVA (پایه + variants + defaultVariants)
**کد نمونه:**
```tsx
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium transition-all disabled:opacity-50",
  {
    variants: {
      variant: {
        default:     "bg-primary text-primary-foreground hover:bg-primary/90",
        outline:     "border bg-background hover:bg-accent hover:text-accent-foreground",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        ghost:       "hover:bg-accent hover:text-accent-foreground",
        link:        "text-primary underline-offset-4 hover:underline",
      },
      size: { default: "h-9 px-4 py-2", sm: "h-8 px-3", lg: "h-10 px-6", icon: "size-9" },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);
export type ButtonVariants = VariantProps<typeof buttonVariants>;
```
**چرا تمیز است:** به‌جای if/else یا چند کامپوننت تکراری، یک تابع variants همه‌ی حالت‌ها را می‌سازد؛ `VariantProps` تایپ propها را خودکار از همان تعریف می‌گیرد (تک‌منبع). افزودن variant جدید = یک خط.
**در دشت‌زاد:** برای دکمه‌ها، بَج‌های وضعیت محصول (موجود/ناموجود/پیش‌سفارش)، تگ تخفیف و چیپ‌ها از CVA با کلاس‌های `dz-*` استفاده کن. این بزرگ‌ترین اهرم «کاهش کد» برای تک‌توسعه‌دهنده است.

### الگو: تابع `cn()` — ادغام کلاس با رفع تعارض
**کد نمونه:**
```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
```
استفاده: `className={cn(buttonVariants({ variant, size }), className)}`
**چرا تمیز است:** `clsx` کلاس‌های شرطی را جمع می‌کند و `twMerge` تعارض را حل می‌کند (مثلاً `px-2 px-4` → فقط `px-4`)؛ پس prop `className` بیرونی همیشه برنده است و override تمیز می‌شود.
**در دشت‌زاد:** `cn` را در `lib/utils.ts` بگذار و در هر کامپوننت استفاده کن — تضمین می‌کند override استایل از بیرون بدون `!important` کار کند.

### الگو: توکن معنایی با `@theme inline` و زوج foreground (تیلویند v4)
**کد نمونه:**
```css
@custom-variant dark (&:is(.dark *));      /* تعریف واریانت dark */

@theme inline {
  --color-primary: var(--primary);                 /* توکن خام → utility */
  --color-primary-foreground: var(--primary-foreground);
  --radius-sm: calc(var(--radius) * 0.6);          /* مقیاس شعاع از یک متغیر */
  --radius-lg: var(--radius);
}
:root { --primary: oklch(0.6 0.2 27); --primary-foreground: oklch(0.98 0 0); --radius: 0.625rem; }
.dark { --primary: oklch(0.7 0.18 27); /* ... */ }
```
**چرا تمیز است:** هر رنگ یک زوج `X` / `X-foreground` دارد → کنتراست همیشه درست؛ تم تاریک فقط با عوض‌کردن متغیرها کار می‌کند بدون تکرار کلاس؛ کل مقیاس شعاع از یک `--radius` مشتق می‌شود.
**در دشت‌زاد:** توکن‌های `dz-*` را با همین کنوانسیون زوجی بساز (`--color-dz-primary` + `--color-dz-primary-foreground`)؛ یک `--dz-radius` پایه و بقیه با `calc`. اگر تم تاریک خواستیم، رایگان به‌دست می‌آید.

### الگو: container queries و arbitrary variants به‌جای breakpoint سراسری
**کد نمونه:**
```tsx
<div className="@container/card-header grid grid-rows-[auto_auto] has-data-[slot=card-action]:grid-cols-[1fr_auto]">
<button className="h-9 px-4 has-[>svg]:px-3 [&_svg]:size-4" />
```
**چرا تمیز است:** `@container` به اندازه‌ی والد واکنش می‌دهد نه viewport → کامپوننت در هر جای صفحه درست می‌چیند؛ `has-[>svg]` و `[&_svg]` استایل را شرطی به محتوا می‌کنند بدنِ prop اضافه.
**در دشت‌زاد:** کارت محصول که در گرید و در اسلایدر و در سایدبار استفاده می‌شود را با `@container` بساز تا در هر عرضی درست بماند (به‌جای نوشتن چند نسخه).

---

## از Josh Comeau (مقالات CSS)

### الگو: عبور مقدار دینامیک به‌صورت CSS variable (نه inline style)
**کد نمونه:**
```tsx
// به‌جای style={{ width: progress + '%' }} که هر بار استایل جدید می‌سازد:
<div
  className="h-2 w-[var(--w)] rounded-full bg-dz-primary transition-all"
  style={{ '--w': `${progress}%` } as React.CSSProperties}
/>
```
**چرا تمیز است:** فقط یک CSS variable عوض می‌شود نه کل قاعده‌ی استایل؛ کلاس‌های Tailwind ثابت می‌مانند (کش‌پذیر) و مقدار دینامیک از طریق متغیر تزریق می‌شود → جداسازی تمیز «استایل ثابت» از «مقدار متغیر».
**در دشت‌زاد:** برای نوار پیشرفت ارسال رایگان («۵۰٬۰۰۰ تومان تا ارسال رایگان»)، اسلایدر قیمت فیلتر، و درصد تخفیف. با کلاس‌های `dz-*` ترکیب کن.
> منبع: https://www.joshwcomeau.com/css/css-variables-for-react-devs/

### اصل: «happy path» — مجموعه‌ی کوچک قواعد ثابت به‌جای آزادی کامل
Josh توصیه می‌کند به‌جای استفاده‌ی آزادِ هر ابزار استایل، یک «مسیر شاد» محدود و تکرارشونده انتخاب کنی (توکن‌های ثابت، الگوهای ثابت چیدمان) تا تصمیم‌گیری کم و یکدستی زیاد شود.
**در دشت‌زاد:** فقط از توکن‌های `dz-*` و مقیاس فاصله‌ی Tailwind استفاده کن؛ از مقادیر دلخواه (`[13px]`) جز در موارد استثنا پرهیز کن تا طراحی یکدست بماند.
> منبع: https://www.joshwcomeau.com/css/styled-components/

---
> منبع: تحلیل `t3-oss/create-t3-app`، `leerob.io`، `shadcn-ui/ui`، مقالات Josh Comeau. الگوهای @layer و سایت محتوامحور از `tailwindcss.com` در ادامه.
