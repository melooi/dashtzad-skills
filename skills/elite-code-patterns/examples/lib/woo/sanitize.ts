// نمونه‌ی مرجع — پاک‌سازی HTML محتوای ووکامرس قبل از dangerouslySetInnerHTML
// مرجع: references/seo-performance.md / components.md → ریسک XSS محتوای WP
//
// توضیحات محصول از وردپرس/ووکامرس می‌آید و HTML خام دارد؛ چون منبع ممکن است
// آلوده باشد (نقش ادمین تنها تضمین نیست)، قبل از رندر باید sanitize شود.
//
// نصب: pnpm add isomorphic-dompurify
//   (روی سرور با jsdom و روی کلاینت با DOMPurify بومی کار می‌کند)
import DOMPurify from "isomorphic-dompurify";

// تگ‌ها/اتریبیوت‌های مجاز برای محتوای محصول — مینیمال و امن
const ALLOWED_TAGS = [
  "p", "br", "strong", "b", "em", "i", "u", "ul", "ol", "li",
  "h2", "h3", "h4", "blockquote", "a", "img", "table", "thead",
  "tbody", "tr", "th", "td", "span",
];
const ALLOWED_ATTR = ["href", "title", "target", "rel", "src", "alt", "width", "height"];

/** HTML امن‌شده‌ی محتوای ووکامرس */
export function sanitizeProductHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    // لینک‌های خارجی همیشه noopener؛ از javascript: protocol جلوگیری می‌کند
    ADD_ATTR: ["target", "rel"],
    FORBID_TAGS: ["script", "style", "iframe", "form", "input"],
    FORBID_ATTR: ["onerror", "onload", "onclick", "style"],
  });
}
