// نمونه‌ی مرجع — ماژول مرکزی پول (تک‌منبع حقیقت واحد قیمت)
// مرجع: references/seo-performance.md → JSON-LD، و توضیح واحد پول
//
// تصمیم دشت‌زاد: قیمت‌ها در WooCommerce به «تومان» ذخیره می‌شوند.
// نمایش UI = تومان. اما schema.org فقط کد ISO 4217 می‌پذیرد و برای ایران
// تنها کد معتبر «IRR» (ریال) است؛ پس JSON-LD همیشه باید به ریال باشد.
// تومان = ۱۰ ریال.

// واحد ذخیره‌ی قیمت در API. اگر روزی به ریال تغییر کرد، فقط همین خط عوض شود.
export const STORED_UNIT: "toman" | "rial" = "toman";

// واحد معتبر schema.org برای ایران (فقط ISO 4217)
export const SCHEMA_CURRENCY = "IRR" as const;

const RIAL_PER_TOMAN = 10;

/** عدد ذخیره‌شده → ریال (برای JSON-LD / structured data) */
export function toRial(stored: number): number {
  return STORED_UNIT === "toman" ? stored * RIAL_PER_TOMAN : stored;
}

/** عدد ذخیره‌شده → تومان (برای نمایش به کاربر) */
export function toToman(stored: number): number {
  return STORED_UNIT === "toman" ? stored : Math.round(stored / RIAL_PER_TOMAN);
}

/** نمایش فارسی قیمت به تومان با جداکننده‌ی هزارگان */
export function formatToman(stored: number): string {
  return new Intl.NumberFormat("fa-IR").format(toToman(stored)) + " تومان";
}
