// نمونه‌ی مرجع — کلاینت API ژنریک و تایپ‌شده (یک fetch مرکزی)
// مرجع: references/architecture.md → «کلاینت API ژنریک و تایپ‌شده»
import "server-only"; // اگر در کلاینت import شود، بیلد می‌شکند → کلید لو نمی‌رود
import { env } from "./env";

// هدر Basic Auth ووکامرس از consumer key/secret
function wooAuthHeader(): string {
  const token = Buffer.from(
    `${env.WOO_CONSUMER_KEY}:${env.WOO_CONSUMER_SECRET}`,
  ).toString("base64");
  return `Basic ${token}`;
}

export type WooFetchOptions = {
  // مسیر نسبی به WOO_API_URL، مثلاً "products?slug=..."
  path: string;
  // کش/تازه‌سازی — هر فراخوانی باید tag بدهد تا webhook بتواند باطل کند
  revalidate?: number | false;
  tags?: string[];
  init?: RequestInit;
};

/**
 * یک نقطه‌ی مرکزی برای همه‌ی fetchهای WooCommerce:
 * auth، base URL، هندل خطا، و کش‌گذاری tag-محور یک‌جا.
 * خروجی به‌صورت `unknown` برمی‌گردد تا فراخواننده مجبور به zod parse شود.
 */
export async function wooFetch({
  path,
  revalidate = 3600,
  tags = [],
  init,
}: WooFetchOptions): Promise<unknown> {
  const url = `${env.WOO_API_URL}/${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/json",
      Authorization: wooAuthHeader(),
      ...init?.headers,
    },
    next: { revalidate, tags },
  });

  if (!res.ok) {
    // هندل خطای متمرکز — پیام واضح با مسیر برای دیباگ
    throw new Error(`WOO fetch ${res.status} for /${path}`);
  }
  // ts-reset باعث می‌شود این از پیش unknown باشد؛ امضای صریح برای وضوح
  return (await res.json()) as unknown;
}

// تگ‌های کش — همان‌ها در route وبهوک برای revalidateTag استفاده می‌شوند
export const WOO_TAGS = {
  products: "woo:products",
  categories: "woo:categories",
  cart: "woo:cart",
} as const;
