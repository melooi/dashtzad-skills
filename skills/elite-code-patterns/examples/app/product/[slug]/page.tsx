// نمونه‌ی مرجع — صفحه‌ی محصول دشت‌زاد (app/product/[slug]/page.tsx)
// مراجع: seo-performance.md (generateMetadata، JSON-LD، Suspense، sizes)، components.md
import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { env } from "../../../lib/woo/env";
import { getProduct, type Product } from "../../../lib/woo/products";
import { formatToman, toRial, SCHEMA_CURRENCY } from "../../../lib/woo/money";
import { sanitizeProductHtml } from "../../../lib/woo/sanitize";

type Params = { params: Promise<{ slug: string }> };

// ── متادیتای پویا (یک fetch مشترک با بدنه چون getProduct با cache() است) ──
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  return {
    title: product.seo.title || product.name,
    description: product.seo.description || product.shortDescription,
    alternates: { canonical: `/product/${slug}` },
    robots: {
      index: product.isIndexable,
      follow: product.isIndexable,
    },
    openGraph: {
      title: product.name,
      images: product.images[0]
        ? [{ url: product.images[0].src, alt: product.images[0].alt }]
        : [],
    },
  };
}

// ── JSON-LD ساختاریافته‌ی Product (بزرگ‌ترین برد SEO) ─────────────────────
function ProductJsonLd({ product }: { product: Product }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: product.images.map((i) => i.src),
    offers: {
      "@type": "Offer",
      // schema.org فقط ISO 4217 می‌پذیرد → قیمتِ تومانی به ریال تبدیل می‌شود
      priceCurrency: SCHEMA_CURRENCY, // "IRR"
      price: toRial(product.price),
      availability: product.isAvailable
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${env.NEXT_PUBLIC_SITE_URL}/product/${product.slug}`,
    },
  };
  return (
    <script
      type="application/ld+json"
      // در Server Component تزریق می‌شود؛ بدون JS کلاینت
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

// ── صفحه (Server Component؛ فقط جزیره‌های تعاملی "use client" هستند) ──────
export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProduct(slug);

  return (
    <>
      <ProductJsonLd product={product} />
      {/* فاصله‌گذاری منطقی (ms/me) برای سازگاری RTL */}
      <main className="mx-auto max-w-(--breakpoint-xl) px-4 py-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* گالری: استریم‌شده تا بدنه را بلاک نکند */}
          <div className="basis-full lg:basis-3/5">
            <Suspense fallback={<div className="aspect-square w-full rounded-dz bg-dz-muted" />}>
              <Gallery images={product.images} name={product.name} />
            </Suspense>
          </div>

          {/* اطلاعات و خرید */}
          <div className="basis-full lg:basis-2/5">
            <h1 className="text-2xl font-bold text-dz-foreground">{product.name}</h1>
            <p className="mt-2 text-3xl font-extrabold text-dz-primary">
              {formatToman(product.price)}
            </p>
            {product.isOnSale && (
              <p className="mt-1 text-dz-muted-foreground line-through">
                {formatToman(product.regularPrice)}
              </p>
            )}

            {/* جزیره‌ی تعاملی کلاینت — افزودن به سبد (Server Action داخلش) */}
            <Suspense fallback={null}>
              {/* <AddToCart productId={product.id} available={product.isAvailable} /> */}
            </Suspense>

            {/* HTML ووکامرس قبل از رندر sanitize می‌شود (ضد XSS) */}
            <div
              className="prose-dz mt-6"
              dangerouslySetInnerHTML={{
                __html: sanitizeProductHtml(product.description),
              }}
            />
          </div>
        </div>

        <Suspense fallback={null}>
          <RelatedProducts categorySlug={product.categories[0]?.slug} />
        </Suspense>
      </main>
    </>
  );
}

// گالری (نمونه ساده — در پروژه‌ی واقعی کامپوننت کلاینت تعاملی)
function Gallery({ images, name }: { images: Product["images"]; name: string }) {
  const first = images[0];
  if (!first) return null;
  return (
    <Image
      src={first.src}
      alt={first.alt || name}
      width={800}
      height={800}
      priority // تصویر LCP
      sizes="(min-width: 1024px) 60vw, 100vw"
      className="aspect-square w-full rounded-dz object-cover"
    />
  );
}

// محصولات مرتبط — async، استریم‌شده
async function RelatedProducts({ categorySlug }: { categorySlug?: string }) {
  if (!categorySlug) return null;
  // const related = await getProductsByCategory(categorySlug);
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl font-bold text-dz-foreground">محصولات مرتبط</h2>
      {/* گرید کارت‌های محصول با sizes دقیق برای هر next/image */}
    </section>
  );
}
