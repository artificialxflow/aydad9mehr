import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { postToBlogPost } from '@/lib/blog/mappers';

type Params = { params: Promise<{ slug: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { slug } = await params;
  try {
    const row = await prisma.post.findUnique({ where: { slug } });
    if (!row || !row.published) {
      return NextResponse.json({ error: 'مقاله یافت نشد' }, { status: 404 });
    }
    await prisma.post.update({
      where: { id: row.id },
      data: { views: { increment: 1 } },
    });
    return NextResponse.json({ post: postToBlogPost({ ...row, views: row.views + 1 }) });
  } catch (error) {
    console.error('[blog/slug]', error);
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}
