'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useApp, Avatar, SenryuInput } from '@/components/AppUI';
import { Heart, Sparkles, CheckCircle } from 'lucide-react';

type VerseItem = {
  id: string;
  kami: string;
  naka: string;
  shimo: string;
  order: number;
  author: { id: string; displayName: string; avatarUrl: string | null };
  likeCount: number;
  isLiked: boolean;
};

type NovelDetail = {
  id: string;
  title: string;
  description: string | null;
  mode: 'SOLO' | 'RELAY';
  isCompleted: boolean;
  author: { id: string; displayName: string; avatarUrl: string | null };
  likeCount: number;
  isLiked: boolean;
  verses: VerseItem[];
};

export default function NovelDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, theme } = useApp();
  const isBungo = theme === 'bungo';

  const [novel, setNovel] = useState<NovelDetail | null>(null);
  const [kami, setKami] = useState('');
  const [naka, setNaka] = useState('');
  const [shimo, setShimo] = useState('');
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');

  const fetchNovel = () => {
    fetch(`/api/novels/${id}`)
      .then((r) => r.json())
      .then((d) => setNovel(d.novel || null));
  };

  useEffect(() => {
    fetchNovel();
  }, [id]);

  if (!novel) return <div className="text-center py-12 opacity-60">読み込み中...</div>;

  const canAppend =
    user && !novel.isCompleted && (novel.mode === 'RELAY' || novel.author.id === user.id);

  const handleAppend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setPosting(true);
    const res = await fetch(`/api/novels/${id}/verses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kami, naka, shimo }),
    });
    const data = await res.json();
    setPosting(false);
    if (!res.ok) {
      setError(data.error || '投稿に失敗しました');
      return;
    }
    setKami('');
    setNaka('');
    setShimo('');
    fetchNovel();
  };

  const handleLikeNovel = async () => {
    if (!user) return alert('ログインしてください');
    await fetch(`/api/novels/${id}/like`, { method: 'POST' });
    fetchNovel();
  };

  const handleLikeVerse = async (verseId: string) => {
    if (!user) return alert('ログインしてください');
    await fetch(`/api/novels/${id}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verseId }),
    });
    fetchNovel();
  };

  const toggleComplete = async () => {
    await fetch(`/api/novels/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isCompleted: !novel.isCompleted }),
    });
    fetchNovel();
  };

  return (
    <div className="space-y-6">
      {/* 作品ヘッダー */}
      <div
        className={`p-6 rounded-xl border ${
          isBungo
            ? 'bg-[#fbf9f4] border-[#d5cbb8]'
            : 'bg-white border-gray-200 shadow-sm'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold px-2.5 py-1 rounded bg-amber-100 text-amber-900">
            {novel.mode === 'RELAY' ? 'リレー小説（誰でも追記OK）' : 'ソロ小説'}
          </span>
          {user?.id === novel.author.id && (
            <button
              onClick={toggleComplete}
              className="text-xs px-3 py-1 rounded border border-gray-400 hover:bg-black/5 flex items-center gap-1"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              {novel.isCompleted ? '連載中に戻す' : 'この作品を完結にする'}
            </button>
          )}
        </div>

        <h1 className="text-2xl font-bold mb-2">{novel.title}</h1>
        {novel.description && <p className="text-sm opacity-80 mb-4">{novel.description}</p>}

        <div className="flex items-center justify-between pt-3 border-t border-black/10">
          <div className="flex items-center gap-2 text-sm">
            <Avatar url={novel.author.avatarUrl} name={novel.author.displayName} size="sm" />
            <span>発起人：{novel.author.displayName}</span>
          </div>

          <button
            onClick={handleLikeNovel}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border transition ${
              novel.isLiked
                ? 'bg-rose-600 text-white border-rose-600'
                : 'border-gray-300 hover:bg-rose-50'
            }`}
          >
            <Heart className="w-4 h-4 fill-current" />
            <span>あっぱれ！ ({novel.likeCount})</span>
          </button>
        </div>
      </div>

      {/* 本文エリア（文豪モード：縦書き巻物風 / SNSモード：チャット・タイムライン風） */}
      {isBungo ? (
        <div className="p-6 rounded-xl border bg-[#f2ece0] border-[#d5cbb8] overflow-x-auto">
          <div className="writing-vertical min-h-[340px] max-h-[460px] mx-auto flex flex-col gap-6 py-4 px-2">
            {novel.verses.map((v) => (
              <div key={v.id} className="flex items-center justify-between gap-4 border-l border-[#d5cbb8]/60 pl-4">
                <p className="text-lg sm:text-xl tracking-widest leading-loose">
                  {v.kami}　{v.naka}　{v.shimo}
                </p>
                <div className="flex items-center gap-2 text-xs opacity-70">
                  <span>（{v.author.displayName}）</span>
                  <button
                    onClick={() => handleLikeVerse(v.id)}
                    className={`p-1 rounded ${v.isLiked ? 'text-amber-700 font-bold' : ''}`}
                    title="この一句を推す"
                  >
                    ★{v.likeCount > 0 ? v.likeCount : ''}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {novel.verses.map((v) => (
            <div
              key={v.id}
              className="p-4 rounded-xl bg-white border border-gray-200 shadow-sm flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <Avatar url={v.author.avatarUrl} name={v.author.displayName} size="sm" />
                <div>
                  <div className="text-xs text-gray-500 mb-1">
                    第{v.order}句 ・ {v.author.displayName}
                  </div>
                  <p className="text-base sm:text-lg font-bold tracking-wide">
                    {v.kami}　{v.naka}　{v.shimo}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleLikeVerse(v.id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border ${
                  v.isLiked
                    ? 'bg-amber-100 border-amber-400 text-amber-900 font-bold'
                    : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                }`}
                title="推し句"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{v.likeCount}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 続きを詠むフォーム */}
      {canAppend ? (
        <div
          className={`p-5 rounded-xl border ${
            isBungo
              ? 'bg-[#fbf9f4] border-[#d5cbb8]'
              : 'bg-white border-gray-200 shadow-sm'
          }`}
        >
          <h2 className="text-sm font-bold mb-3">
            {novel.mode === 'RELAY' ? '次の句をリレーで繋ぐ' : '続きの句を書き足す'}
          </h2>
          <form onSubmit={handleAppend} className="space-y-4">
            <SenryuInput
              kami={kami}
              naka={naka}
              shimo={shimo}
              onChange={(f, val) => {
                if (f === 'kami') setKami(val);
                if (f === 'naka') setNaka(val);
                if (f === 'shimo') setShimo(val);
              }}
            />
            {error && <p className="text-xs text-red-600 font-bold">{error}</p>}
            <button
              type="submit"
              disabled={posting}
              className={`px-6 py-2.5 rounded-lg text-sm font-bold text-white ${
                isBungo
                  ? 'bg-[#8b3a3a] hover:bg-[#702d2d]'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              } disabled:opacity-50`}
            >
              {posting ? '投稿中...' : 'この句を繋ぐ'}
            </button>
          </form>
        </div>
      ) : novel.isCompleted ? (
        <div className="text-center py-4 text-sm opacity-70">― 完 ―</div>
      ) : null}
    </div>
  );
}
