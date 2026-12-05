import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const currentUser = await getCurrentUser();
    const novel = await prisma.novel.findUnique({
      where: { id: params.id },
      include: {
        author: {
          select: { id: true, username: true, displayName: true, avatarUrl: true },
        },
        verses: {
          orderBy: { order: 'asc' },
          include: {
            author: {
              select: { id: true, username: true, displayName: true, avatarUrl: true },
            },
            likes: true,
          },
        },
        likes: true,
      },
    });

    if (!novel) {
      return NextResponse.json({ error: '作品が見つかりません' }, { status: 404 });
    }

    const isLiked = currentUser
      ? novel.likes.some((l) => l.userId === currentUser.id)
      : false;

    const formattedVerses = novel.verses.map((v) => ({
      id: v.id,
      kami: v.kami,
      naka: v.naka,
      shimo: v.shimo,
      order: v.order,
      createdAt: v.createdAt,
      author: v.author,
      likeCount: v.likes.length,
      isLiked: currentUser ? v.likes.some((l) => l.userId === currentUser.id) : false,
    }));

    return NextResponse.json({
      novel: {
        id: novel.id,
        title: novel.title,
        description: novel.description,
        mode: novel.mode,
        isCompleted: novel.isCompleted,
        createdAt: novel.createdAt,
        author: novel.author,
        likeCount: novel.likes.length,
        isLiked,
        verses: formattedVerses,
      },
    });
  } catch (error) {
    console.error('Get novel detail error:', error);
    return NextResponse.json({ error: '作品の取得に失敗しました' }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
    }

    const novel = await prisma.novel.findUnique({ where: { id: params.id } });
    if (!novel || novel.authorId !== currentUser.id) {
      return NextResponse.json({ error: '権限がありません' }, { status: 403 });
    }

    const { isCompleted } = await req.json();
    const updated = await prisma.novel.update({
      where: { id: params.id },
      data: { isCompleted: Boolean(isCompleted) },
    });

    return NextResponse.json({ novel: updated });
  } catch (error) {
    console.error('Update novel error:', error);
    return NextResponse.json({ error: '更新に失敗しました' }, { status: 500 });
  }
}
