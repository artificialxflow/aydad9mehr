import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminUser } from '@/lib/auth/require-admin';
import { postToBlogPost } from '@/lib/blog/mappers';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  const { id } = await params;
  try {
    const body = await req.json();
    const row = await prisma.post.update({
      where: { id },
      data: {
        title: typeof body.title === 'string' ? body.title : undefined,
        slug: typeof body.slug === 'string' && body.slug.trim() ? body.slug.trim() : undefined,
        content: typeof body.content === 'string' ? body.content : undefined,
        excerpt: typeof body.summary === 'string' ? body.summary : undefined,
        category: typeof body.category === 'string' ? body.category : undefined,
        published: typeof body.published === 'boolean' ? body.published : undefined,
        coverImage:
          typeof body.coverImage === 'string' ? body.coverImage || null : undefined,
        metaTitle:
          typeof body.metaTitle === 'string' ? body.metaTitle || null : undefined,
        metaDescription:
          typeof body.metaDescription === 'string'
            ? body.metaDescription || null
            : undefined,
        author: typeof body.author === 'string' ? body.author : undefined,
      },
    });
    return NextResponse.json({ post: postToBlogPost(row) });
  } catch (error) {
    console.error('[admin/blog PATCH]', error);
    return NextResponse.json({ error: 'خطا در ویرایش' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  const { id } = await params;
  try {
    await prisma.post.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[admin/blog DELETE]', error);
    return NextResponse.json({ error: 'خطا در حذف' }, { status: 500 });
  }
}
