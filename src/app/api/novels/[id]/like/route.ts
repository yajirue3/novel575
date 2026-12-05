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

    const { verseId } = await req.json().catch(() => ({ verseId: null }));

    // 個別の「推し句」へのいいね
    if (verseId) {
      const existing = await prisma.verseLike.findUnique({
        where: { userId_verseId: { userId: currentUser.id, verseId } },
      });

      if (existing) {
        await prisma.verseLike.delete({ where: { id: existing.id } });
        return NextResponse.json({ liked: false });
      } else {
        await prisma.verseLike.create({
          data: { userId: currentUser.id, verseId },
        });
        return NextResponse.json({ liked: true });
      }
    }

    // 作品全体への「あっぱれ（いいね）」
    const existing = await prisma.like.findUnique({
      where: { userId_novelId: { userId: currentUser.id, novelId: params.id } },
    });

    if (existing) {
      await prisma.like.delete({ where: { id: existing.id } });
      return NextResponse.json({ liked: false });
    } else {
      await prisma.like.create({
        data: { userId: currentUser.id, novelId: params.id },
      });
      return NextResponse.json({ liked: true });
    }
  } catch (error) {
    console.error('Like error:', error);
    return NextResponse.json({ error: '操作に失敗しました' }, { status: 500 });
  }
}
