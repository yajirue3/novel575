import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'ログインが必要です' }, { status: 401 });
    }

    const formData = await req.formData();
    const displayName = formData.get('displayName') as string | null;
    const bio = formData.get('bio') as string | null;
    const file = formData.get('avatar') as File | null;

    let avatarUrl = currentUser.avatarUrl;

    if (file && file.size > 0) {
      if (file.size > 4 * 1024 * 1024) {
        return NextResponse.json(
          { error: '画像サイズは4MB以下にしてください' },
          { status: 400 }
        );
      }

      const ext = file.name.split('.').pop() || 'png';
      const blob = await put(`avatars/${currentUser.id}-${Date.now()}.${ext}`, file, {
        access: 'public',
      });
      avatarUrl = blob.url;
    }

    const updated = await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        displayName: displayName?.trim() || currentUser.displayName,
        bio: bio !== null ? bio.trim() : currentUser.bio,
        avatarUrl,
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { error: 'プロフィールの更新に失敗しました' },
      { status: 500 }
    );
  }
}
