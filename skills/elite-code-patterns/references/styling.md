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
> منبع: تحلیل `t3-oss/create-t3-app` و `leerob.io`. الگوهای CVA، variantها، @layer components و سازماندهی توکن از `shadcn-ui/ui` و `tailwindlabs/tailwindcss.com` در ادامه تکمیل می‌شوند.
