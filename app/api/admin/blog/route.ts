import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminUser } from '@/lib/auth/require-admin';
import { postToBlogPost, slugifyTitle } from '@/lib/blog/mappers';

export async function GET() {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  try {
    const rows = await prisma.post.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json({ posts: rows.map(postToBlogPost) });
  } catch (error) {
    console.error('[admin/blog GET]', error);
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    if (!title || !content) {
      return NextResponse.json({ error: 'عنوان و متن الزامی است' }, { status: 400 });
    }

    const slug =
      typeof body.slug === 'string' && body.slug.trim()
        ? body.slug.trim()
        : slugifyTitle(title);

    const row = await prisma.post.create({
      data: {
        title,
        slug,
        content,
        excerpt: typeof body.summary === 'string' ? body.summary : content.slice(0, 160),
        category: typeof body.category === 'string' ? body.category : 'عمومی',
        author: typeof body.author === 'string' ? body.author : 'آیداد',
        published: body.published !== false,
        coverImage: typeof body.coverImage === 'string' ? body.coverImage || null : undefined,
        metaTitle: typeof body.metaTitle === 'string' ? body.metaTitle || null : undefined,
        metaDescription:
          typeof body.metaDescription === 'string' ? body.metaDescription || null : undefined,
      },
    });

    return NextResponse.json({ post: postToBlogPost(row) });
  } catch (error) {
    console.error('[admin/blog POST]', error);
    return NextResponse.json({ error: 'خطا در ایجاد مقاله' }, { status: 500 });
  }
}
