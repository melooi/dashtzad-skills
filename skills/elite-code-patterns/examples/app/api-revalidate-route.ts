// نمونه‌ی مرجع — route وبهوک WooCommerce برای تازه‌سازی کش (مسیر واقعی: app/api/revalidate/route.ts)
// مرجع: references/components.md → «webhook → revalidateTag»
// ستون فقرات کش روی VPS (چون روی Vercel نیستیم، ISR زمان‌بندی‌شده‌ی کور نمی‌خواهیم).
//
// امنیت: ووکامرس هر وبهوک را با HMAC-SHA256 امضا می‌کند و در هدر
// `x-wc-webhook-signature` (base64) می‌فرستد. به‌جای اعتماد به secret داخل URL،
// امضا را روی بدنه‌ی خام تأیید می‌کنیم (مقاوم در برابر جعل و timing attack).
import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { WOO_TAGS } from "../../lib/woo/client";

// node:crypto روی Edge کار نمی‌کند → اجبار به Node runtime
export const runtime = "nodejs";

// در .env: WOO_WEBHOOK_SECRET = همان secret تنظیم‌شده در وبهوک ووکامرس
function isValidSignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = createHmac("sha256", secret).update(rawBody, "utf8").digest("base64");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  // طول باید برابر باشد وگرنه timingSafeEqual خطا می‌دهد
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const secret = process.env.WOO_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ status: 500 }, { status: 500 });

  // بدنه باید «خام» خوانده شود تا HMAC با امضای ووکامرس بخواند
  const rawBody = await req.text();
  const signature = req.headers.get("x-wc-webhook-signature");

  if (!isValidSignature(rawBody, signature, secret)) {
    return NextResponse.json({ status: 401 }, { status: 401 });
  }

  // تاپیک از هدر می‌آید: مثل "product.updated" / "product.deleted"
  const topic = req.headers.get("x-wc-webhook-topic") ?? "";
  if (topic.startsWith("product")) {
    revalidateTag(WOO_TAGS.products);
  } else if (topic.startsWith("category") || topic.startsWith("product_cat")) {
    revalidateTag(WOO_TAGS.categories);
  }
  // تاپیک ناشناخته → no-op، ولی همچنان 200 تا ووکامرس وبهوک را disable نکند

  return NextResponse.json({ revalidated: true, now: Date.now() });
}
