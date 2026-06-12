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
> منبع: تحلیل `t3-oss/create-t3-app`. الگوهای CVA، variantها، @layer components و سازماندهی توکن از `shadcn-ui/ui` و `tailwindlabs/tailwindcss.com` در ادامه تکمیل می‌شوند.
