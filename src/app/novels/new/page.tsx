'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp, SenryuInput } from '@/components/AppUI';
import { Plus, Trash2 } from 'lucide-react';

export default function NewNovelPage() {
  const { user, theme } = useApp();
  const isBungo = theme === 'bungo';
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mode, setMode] = useState<'SOLO' | 'RELAY'>('SOLO');
  const [verses, setVerses] = useState([{ kami: '', naka: '', shimo: '' }]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="mb-4">作品を投稿するにはログインしてください</p>
        <button
          onClick={() => router.push('/auth')}
          className="px-4 py-2 rounded bg-stone-800 text-white text-sm"
        >
          ログイン画面へ
        </button>
      </div>
    );
  }

  const updateVerse = (idx: number, field: 'kami' | 'naka' | 'shimo', val: string) => {
    setVerses((prev) => prev.map((v, i) => (i === idx ? { ...v, [field]: val } : v)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const res = await fetch('/api/novels', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, mode, verses }),
    });
    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setError(data.error || '投稿に失敗しました');
      return;
    }

    router.push(`/novels/${data.novel.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div
        className={`p-6 rounded-xl border ${
          isBungo
            ? 'bg-[#fbf9f4] border-[#d5cbb8]'
            : 'bg-white border-gray-200 shadow-sm'
        }`}
      >
        <h1 className="text-xl font-bold mb-6">新しい川柳小説を詠む</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 執筆スタイル選択 */}
          <div>
            <label className="block text-xs font-bold mb-2">執筆モード</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('SOLO')}
                className={`p-3 rounded-lg border text-left transition ${
                  mode === 'SOLO'
                    ? isBungo
                      ? 'border-[#8b3a3a] bg-[#8b3a3a]/10 font-bold'
                      : 'border-indigo-600 bg-indigo-50 font-bold'
                    : 'border-gray-300 opacity-70'
                }`}
              >
                <div className="text-sm">ソロ執筆モード</div>
                <div className="text-[11px] font-normal opacity-75 mt-0.5">
                  自分ひとりで連作を紡ぎます
                </div>
              </button>
              <button
                type="button"
                onClick={() => setMode('RELAY')}
                className={`p-3 rounded-lg border text-left transition ${
                  mode === 'RELAY'
                    ? isBungo
                      ? 'border-[#8b3a3a] bg-[#8b3a3a]/10 font-bold'
                      : 'border-indigo-600 bg-indigo-50 font-bold'
                    : 'border-gray-300 opacity-70'
                }`}
              >
                <div className="text-sm">リレー執筆モード</div>
                <div className="text-[11px] font-normal opacity-75 mt-0.5">
                  他の人も一句ずつ続きを投稿できます
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">作品タイトル</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例：深夜コンビニの怪異"
              className="w-full px-3 py-2 rounded border bg-white border-gray-300 text-black"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">あらすじ・お題メモ（任意）</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="例：ホラー展開歓迎！最後はオチをつけてください"
              className="w-full px-3 py-2 rounded border bg-white border-gray-300 text-black"
            />
          </div>

          {/* 川柳入力エリア */}
          <div className="space-y-4">
            <label className="block text-xs font-bold">本文（五・七・五）</label>
            {verses.map((v, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg border border-black/10 bg-black/[0.02] space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-bold opacity-70">
                  <span>第 {idx + 1} 句</span>
                  {verses.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setVerses((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-red-600 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> 削除
                    </button>
                  )}
                </div>
                <SenryuInput
                  kami={v.kami}
                  naka={v.naka}
                  shimo={v.shimo}
                  onChange={(f, val) => updateVerse(idx, f, val)}
                />
              </div>
            ))}

            <button
              type="button"
              onClick={() => setVerses((prev) => [...prev, { kami: '', naka: '', shimo: '' }])}
              className="flex items-center gap-1 text-xs font-bold px-3 py-2 rounded border border-dashed border-gray-400 hover:bg-black/5"
            >
              <Plus className="w-4 h-4" /> 次の句を追加する
            </button>
          </div>

          {error && <p className="text-xs text-red-600 font-bold">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className={`w-full py-3 rounded-lg font-bold text-white ${
              isBungo
                ? 'bg-[#8b3a3a] hover:bg-[#702d2d]'
                : 'bg-indigo-600 hover:bg-indigo-700'
            } disabled:opacity-50`}
          >
            {submitting ? '投稿中...' : 'この内容で公開する'}
          </button>
        </form>
      </div>
    </div>
  );
}
