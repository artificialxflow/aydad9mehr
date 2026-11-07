import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { postToBlogPost } from '@/lib/blog/mappers';
import { EnamadTrustSeal } from '@/components/common/EnamadTrustSeal';
import { ChevronLeft, Shield } from 'lucide-react';

/** از prerender در build جلوگیری می‌کند تا قبل از migrate fail نشود */
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'وبلاگ و آموزش ایمنی | آیداد',
  description: 'مقالات آموزشی حقوق، ایمنی بانوان و پشتیبانی آیداد',
};

export default async function BlogIndexPage() {
  let posts: ReturnType<typeof postToBlogPost>[] = [];
  try {
    const rows = await prisma.post.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
    posts = rows.map(postToBlogPost);
  } catch (error) {
    console.error('[blog index]', error);
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-elevated/95 backdrop-blur px-3.5 py-3">
        <div className="max-w-md mx-auto flex items-center gap-2 min-w-0">
          <Link href="/" className="p-2 rounded-xl text-muted hover:text-foreground" aria-label="بازگشت">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <Shield className="w-5 h-5 text-purple-400 shrink-0" />
          <h1 className="text-sm font-bold truncate">وبلاگ آیداد</h1>
        </div>
      </header>

      <main className="flex-1 max-w-md mx-auto w-full px-3.5 pt-5 pb-10 space-y-4 text-right min-w-0">
        <p className="text-xs text-muted leading-relaxed">
          آموزش ایمنی، حقوق و پشتیبانی — محتوای منتشرشده برای شهروندان
        </p>

        {posts.length === 0 && (
          <p className="text-xs text-muted-2 rounded-2xl border border-border bg-surface p-4">
            هنوز مقاله‌ای منتشر نشده است.
          </p>
        )}

        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug || post.id}`}
            className="block rounded-3xl border border-border bg-surface overflow-hidden hover:border-purple-500/40 transition-colors min-w-0"
          >
            {post.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={post.coverImage}
                alt=""
                className="h-36 w-full object-cover"
              />
            ) : null}
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-[10px] text-muted">
                <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 font-bold">
                  {post.category}
                </span>
                <span>
                  {post.date} · {post.readTime}
                </span>
              </div>
              <h2 className="text-sm font-bold text-foreground leading-snug">{post.title}</h2>
              <p className="text-xs text-muted-2 leading-relaxed line-clamp-2">{post.summary}</p>
            </div>
          </Link>
        ))}
      </main>

      <footer className="mt-auto border-t border-border px-3.5 py-6">
        <div className="max-w-md mx-auto flex flex-col items-center gap-3 text-center">
          <p className="text-[11px] text-muted">آیداد — امنیت هوشمند برای شما</p>
          <EnamadTrustSeal />
        </div>
      </footer>
    </div>
  );
}
