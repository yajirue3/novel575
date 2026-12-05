import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get('mode'); // "SOLO" | "RELAY" | null

    const novels = await prisma.novel.findMany({
      where: mode && (mode === 'SOLO' || mode === 'RELAY') ? { mode } : undefined,
      orderBy: { updatedAt: 'desc' },
      include: {
        author: {
          select: { id: true, username: true, displayName: true, avatarUrl: true },
        },
        verses: {
          orderBy: { order: 'asc' },
          take: 3, // 一覧表示用に冒頭3句を取得
          include: {
            author: {
              select: { id: true, username: true, displayName: true, avatarUrl: true },
            },
          },
        },
        _count: {
          select: { verses: true, likes: true },
        },
      },
    });

    return NextResponse.json({ novels });
  } catch (error) {
    console.error('Get novels error:', error);
    return NextResponse.json({ error: '一覧の取得に失敗しました' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
    }

    const { title, description, mode, verses } = await req.json();

    if (!title?.trim()) {
      return NextResponse.json({ error: 'タイトルを入力してください' }, { status: 400 });
    }

    if (!Array.isArray(verses) || verses.length === 0) {
      return NextResponse.json({ error: '最低1句（5・7・5）を入力してください' }, { status: 400 });
    }

    for (const v of verses) {
      if (!v.kami?.trim() || !v.naka?.trim() || !v.shimo?.trim()) {
        return NextResponse.json(
          { error: 'すべての句に上五・中七・下五を入力してください' },
          { status: 400 }
        );
      }
    }

    const novel = await prisma.novel.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        mode: mode === 'RELAY' ? 'RELAY' : 'SOLO',
        authorId: currentUser.id,
        verses: {
          create: verses.map((v: { kami: string; naka: string; shimo: string }, idx: number) => ({
            kami: v.kami.trim(),
            naka: v.naka.trim(),
            shimo: v.shimo.trim(),
            order: idx + 1,
            authorId: currentUser.id,
          })),
        },
      },
    });

    return NextResponse.json({ novel });
  } catch (error) {
    console.error('Create novel error:', error);
    return NextResponse.json({ error: '小説の作成に失敗しました' }, { status: 500 });
  }
}
