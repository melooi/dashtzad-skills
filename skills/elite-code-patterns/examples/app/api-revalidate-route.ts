// نمونه‌ی مرجع — route وبهوک WooCommerce برای تازه‌سازی کش (مسیر واقعی: app/api/revalidate/route.ts)
// مرجع: references/components.md → «webhook → revalidateTag»
// ستون فقرات کش روی VPS (چون روی Vercel نیستیم، ISR زمان‌بندی‌شده‌ی کور نمی‌خواهیم).
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { WOO_TAGS } from "../../lib/woo/client";

// در .env: WOO_REVALIDATION_SECRET=...
// وبهوک ووکامرس را به این آدرس وصل کن: /api/revalidate?secret=...&type=product
export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  if (secret !== process.env.WOO_REVALIDATION_SECRET) {
    return NextResponse.json({ status: 401 }, { status: 401 });
  }

  const type = req.nextUrl.searchParams.get("type"); // "product" | "category"
  if (type === "product") revalidateTag(WOO_TAGS.products);
  else if (type === "category") revalidateTag(WOO_TAGS.categories);
  else return NextResponse.json({ status: 200 }); // تاپیک ناشناخته → no-op

  // همیشه 200 تا ووکامرس وبهوک را disable نکند
  return NextResponse.json({ revalidated: true, now: Date.now() });
}
