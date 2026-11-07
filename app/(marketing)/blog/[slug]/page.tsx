import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { postToBlogPost } from '@/lib/blog/mappers';
import { EnamadTrustSeal } from '@/components/common/EnamadTrustSeal';
import { ChevronLeft, Shield } from 'lucide-react';

type PageProps = { params: Promise<{ slug: string }> };

/** از prerender در build جلوگیری می‌کند تا قبل از migrate fail نشود */
export const dynamic = 'force-dynamic';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://aydad.ir';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const row = await prisma.post.findUnique({ where: { slug } });
    if (!row || !row.published) {
      return { title: 'مقاله یافت نشد | آیداد' };
    }

    const title = row.metaTitle || row.title;
    const description =
      row.metaDescription || row.excerpt || row.content.slice(0, 160);
    const ogImage = row.coverImage
      ? row.coverImage.startsWith('http')
        ? row.coverImage
        : `${SITE_URL}${row.coverImage}`
      : undefined;

    return {
      title: `${title} | آیداد`,
      description,
      openGraph: {
        title,
        description,
        type: 'article',
        url: `${SITE_URL}/blog/${row.slug}`,
        images: ogImage ? [{ url: ogImage }] : undefined,
        locale: 'fa_IR',
        siteName: 'آیداد',
      },
      twitter: {
        card: ogImage ? 'summary_large_image' : 'summary',
        title,
        description,
        images: ogImage ? [ogImage] : undefined,
      },
    };
  } catch (error) {
    console.error('[blog metadata]', error);
    return { title: 'وبلاگ آیداد' };
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  let row;
  try {
    row = await prisma.post.findUnique({ where: { slug } });
  } catch (error) {
    console.error('[blog slug]', error);
    notFound();
  }
  if (!row || !row.published) notFound();

  await prisma.post.update({
    where: { id: row.id },
    data: { views: { increment: 1 } },
  });

  const post = postToBlogPost({ ...row, views: row.views + 1 });
  const coverAbs = post.coverImage
    ? post.coverImage.startsWith('http')
      ? post.coverImage
      : `${SITE_URL}${post.coverImage}`
    : undefined;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.metaTitle || post.title,
    description: post.metaDescription || post.summary,
    image: coverAbs ? [coverAbs] : undefined,
    datePublished: row.createdAt.toISOString(),
    dateModified: row.updatedAt.toISOString(),
    author: {
      '@type': 'Person',
      name: post.author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'آیداد',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/images/aydad_woman_hero_1790625713591.jpg`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/blog/${post.slug}`,
    },
    inLanguage: 'fa-IR',
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="sticky top-0 z-30 border-b border-border bg-elevated/95 backdrop-blur px-3.5 py-3">
        <div className="max-w-md mx-auto flex items-center gap-2 min-w-0">
          <Link
            href="/blog"
            className="p-2 rounded-xl text-muted hover:text-foreground"
            aria-label="بازگشت به وبلاگ"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <Shield className="w-5 h-5 text-purple-400 shrink-0" />
          <h1 className="text-sm font-bold truncate">مقاله</h1>
        </div>
      </header>

      <article className="flex-1 max-w-md mx-auto w-full px-3.5 pt-5 pb-10 text-right min-w-0 space-y-4">
        {post.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.coverImage}
            alt=""
            className="w-full max-h-56 object-cover rounded-3xl border border-border"
          />
        ) : null}

        <div className="flex items-center justify-between gap-2 text-[10px] text-muted">
          <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 font-bold">
            {post.category}
          </span>
          <span>
            {post.date} · {post.readTime}
          </span>
        </div>

        <h2 className="text-xl font-black text-foreground leading-snug">{post.title}</h2>
        <p className="text-xs text-muted">نویسنده: {post.author}</p>
        <p className="text-sm text-muted-2 leading-7 whitespace-pre-wrap">{post.content}</p>
      </article>

      <footer className="mt-auto border-t border-border px-3.5 py-6">
        <div className="max-w-md mx-auto flex flex-col items-center gap-3 text-center">
          <Link href="/blog" className="text-xs text-purple-300 font-bold">
            بازگشت به فهرست مقالات
          </Link>
          <EnamadTrustSeal />
        </div>
      </footer>
    </div>
  );
}
