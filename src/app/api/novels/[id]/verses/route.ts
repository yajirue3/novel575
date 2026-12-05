import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
    }

    const novel = await prisma.novel.findUnique({
      where: { id: params.id },
      include: { verses: { orderBy: { order: 'desc' }, take: 1 } },
    });

    if (!novel) {
      return NextResponse.json({ error: '作品が見つかりません' }, { status: 404 });
    }

    if (novel.isCompleted) {
      return NextResponse.json({ error: 'この作品はすでに完結しています' }, { status: 400 });
    }

    if (novel.mode === 'SOLO' && novel.authorId !== currentUser.id) {
      return NextResponse.json(
        { error: 'ソロ執筆作品のため、作者以外は追記できません' },
        { status: 403 }
      );
    }

    const { kami, naka, shimo } = await req.json();
    if (!kami?.trim() || !naka?.trim() || !shimo?.trim()) {
      return NextResponse.json(
        { error: '上五・中七・下五をすべて入力してください' },
        { status: 400 }
      );
    }

    const nextOrder = (novel.verses[0]?.order ?? 0) + 1;

    const verse = await prisma.verse.create({
      data: {
        kami: kami.trim(),
        naka: naka.trim(),
        shimo: shimo.trim(),
        order: nextOrder,
        novelId: novel.id,
        authorId: currentUser.id,
      },
      include: {
        author: {
          select: { id: true, username: true, displayName: true, avatarUrl: true },
        },
      },
    });

    await prisma.novel.update({
      where: { id: novel.id },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ verse });
  } catch (error) {
    console.error('Add verse error:', error);
    return NextResponse.json({ error: '句の投稿に失敗しました' }, { status: 500 });
  }
}
