import type { Post } from '@prisma/client';
import type { BlogPost } from '@/types';

export function postToBlogPost(row: Post): BlogPost {
  const readMin = row.readTimeMinutes ?? Math.max(1, Math.ceil(row.content.length / 800));
  return {
    id: row.id,
    title: row.title,
    summary: row.excerpt || row.content.slice(0, 120),
    content: row.content,
    category: row.category || 'عمومی',
    author: row.author || 'آیداد',
    date: row.createdAt.toLocaleDateString('fa-IR'),
    readTime: `${readMin} دقیقه`,
    views: row.views,
    published: row.published,
    slug: row.slug,
    coverImage: row.coverImage ?? undefined,
    metaTitle: row.metaTitle ?? undefined,
    metaDescription: row.metaDescription ?? undefined,
  };
}

export function slugifyTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\u0600-\u06FF-]+/g, '')
    .slice(0, 80);
}
