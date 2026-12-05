'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp, Avatar } from '@/components/AppUI';
import { Heart, MessageSquare, Users, User } from 'lucide-react';

type NovelItem = {
  id: string;
  title: string;
  description: string | null;
  mode: 'SOLO' | 'RELAY';
  isCompleted: boolean;
  author: { displayName: string; avatarUrl: string | null };
  verses: { id: string; kami: string; naka: string; shimo: string }[];
  _count: { verses: number; likes: number };
};

export default function HomePage() {
  const { theme } = useApp();
  const isBungo = theme === 'bungo';
  const [novels, setNovels] = useState<NovelItem[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'SOLO' | 'RELAY'>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const query = filter === 'ALL' ? '' : `?mode=${filter}`;
    fetch(`/api/novels${query}`)
      .then((r) => r.json())
      .then((d) => setNovels(d.novels || []))
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="space-y-5">
      <div
        className={`p-4 sm:p-5 rounded-xl border ${
          isBungo
            ? 'bg-[#efe9d9] border-[#d5cbb8]'
            : 'bg-white border-gray-200 shadow-sm'
        }`}
      >
        <h1 className="text-lg sm:text-2xl font-bold mb-1">
          五・七・五だけで紡ぐ物語
        </h1>
        <p className="text-xs sm:text-sm opacity-80 mb-3">
          一人の筆致で貫く「ソロ」も、みんなで一句ずつ繋ぐ「リレー」も自由自在。
        </p>

        <div className="flex gap-2">
          {(['ALL', 'SOLO', 'RELAY'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setFilter(m)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition whitespace-nowrap ${
                filter === m
                  ? isBungo
                    ? 'bg-[#8b3a3a] text-white'
                    : 'bg-indigo-600 text-white'
                  : isBungo
                  ? 'bg-[#f7f4eb] border border-[#cbbba0]'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {m === 'ALL' ? 'すべて' : m === 'SOLO' ? 'ソロ小説' : 'リレー小説'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 opacity-60">読み込み中...</div>
      ) : novels.length === 0 ? (
        <div className="text-center py-12 opacity-60">
          まだ作品がありません。最初の物語を詠んでみましょう！
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {novels.map((novel) => (
            <Link
              key={novel.id}
              href={`/novels/${novel.id}`}
              className={`block p-4 sm:p-5 rounded-xl border transition hover:-translate-y-0.5 ${
                isBungo
                  ? 'bg-[#fbf9f4] border-[#d5cbb8] hover:border-[#8b3a3a]'
                  : 'bg-white border-gray-200 shadow-sm hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold ${
                    novel.mode === 'RELAY'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-stone-200 text-stone-800'
                  }`}
                >
                  {novel.mode === 'RELAY' ? (
                    <>
                      <Users className="w-3 h-3" /> リレー
                    </>
                  ) : (
                    <>
                      <User className="w-3 h-3" /> ソロ
                    </>
                  )}
                </span>
                {novel.isCompleted && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    完結済
                  </span>
                )}
              </div>

              <h2 className="text-base sm:text-lg font-bold mb-1 line-clamp-1">{novel.title}</h2>
              {novel.description && (
                <p className="text-xs opacity-75 mb-3 line-clamp-1">{novel.description}</p>
              )}

              {/* 句プレビュー */}
              <div
                className={`my-3 p-4 rounded-lg flex items-center justify-center overflow-x-auto ${
                  isBungo ? 'bg-[#f2ece0]' : 'bg-gray-50'
                }`}
              >
                {isBungo ? (
                  <div className="flex flex-row-reverse gap-5 py-1">
                    {novel.verses.slice(0, 2).map((v) => (
                      <div key={v.id} className="writing-vertical flex flex-col gap-1.5 text-sm sm:text-base tracking-widest">
                        <span className="whitespace-nowrap">{v.kami}</span>
                        <span className="whitespace-nowrap pt-4">{v.naka}</span>
                        <span className="whitespace-nowrap pt-8">{v.shimo}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="w-full space-y-2 text-sm">
                    {novel.verses.slice(0, 2).map((v) => (
                      <div key={v.id} className="font-medium leading-relaxed">
                        <span>{v.kami}</span>　<span>{v.naka}</span>　<span>{v.shimo}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-black/5 text-xs opacity-80">
                <div className="flex items-center gap-2 min-w-0">
                  <Avatar url={novel.author.avatarUrl} name={novel.author.displayName} size="sm" />
                  <span className="truncate">{novel.author.displayName}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {novel._count.verses}句
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5" />
                    {novel._count.likes}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
