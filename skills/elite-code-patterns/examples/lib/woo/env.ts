// نمونه‌ی مرجع برای دشت‌زاد — لایه‌ی env تایپ‌سیف (الگوی t3-env)
// مرجع: references/architecture.md → «اعتبارسنجی env تایپ‌سیف با t3-env + zod»
//
// نصب: pnpm add @t3-oss/env-nextjs zod
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    // کلیدهای WooCommerce REST — هرگز به کلاینت نشت نمی‌کنند
    WOO_API_URL: z.string().url(), // مثال: https://api.dashtzad.com/wp-json/wc/v3
    WOO_CONSUMER_KEY: z.string().min(1),
    WOO_CONSUMER_SECRET: z.string().min(1),
    // secret مشترک با وبهوک ووکامرس برای تأیید امضای HMAC
    WOO_WEBHOOK_SECRET: z.string().min(16),
  },
  client: {
    // برای canonical / sitemap / OG — باید مطلق باشد
    NEXT_PUBLIC_SITE_URL: z.string().url(),
  },
  // در edge/client نمی‌توان process.env را destructure کرد؛ دستی می‌نویسیم
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    WOO_API_URL: process.env.WOO_API_URL,
    WOO_CONSUMER_KEY: process.env.WOO_CONSUMER_KEY,
    WOO_CONSUMER_SECRET: process.env.WOO_CONSUMER_SECRET,
    WOO_WEBHOOK_SECRET: process.env.WOO_WEBHOOK_SECRET,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  },
  skipValidation: !!process.env.SKIP_ENV_VALIDATION, // برای بیلد داکر
  emptyStringAsUndefined: true,
});
