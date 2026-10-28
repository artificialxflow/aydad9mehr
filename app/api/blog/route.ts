import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { postToBlogPost } from '@/lib/blog/mappers';

export async function GET() {
  try {
    const rows = await prisma.post.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ posts: rows.map(postToBlogPost) });
  } catch (error) {
    console.error('[blog GET]', error);
    return NextResponse.json({ error: 'خطا در بارگذاری بلاگ' }, { status: 500 });
  }
}
