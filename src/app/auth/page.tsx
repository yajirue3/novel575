'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/components/AppUI';

export default function AuthPage() {
  const { setUser, theme } = useApp();
  const isBungo = theme === 'bungo';
  const router = useRouter();

  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, displayName }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'エラーが発生しました');
      return;
    }

    setUser(data.user);
    router.push('/');
    router.refresh();
  };

  return (
    <div className="max-w-md mx-auto mt-8">
      <div
        className={`p-6 rounded-xl border ${
          isBungo
            ? 'bg-[#fbf9f4] border-[#d5cbb8]'
            : 'bg-white border-gray-200 shadow-sm'
        }`}
      >
        <div className="flex border-b border-black/10 mb-6">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setError('');
            }}
            className={`flex-1 pb-2.5 text-sm font-bold border-b-2 transition ${
              !isRegister
                ? isBungo
                  ? 'border-[#8b3a3a] text-[#8b3a3a]'
                  : 'border-indigo-600 text-indigo-600'
                : 'border-transparent opacity-50'
            }`}
          >
            ログイン
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setError('');
            }}
            className={`flex-1 pb-2.5 text-sm font-bold border-b-2 transition ${
              isRegister
                ? isBungo
                  ? 'border-[#8b3a3a] text-[#8b3a3a]'
                  : 'border-indigo-600 text-indigo-600'
                : 'border-transparent opacity-50'
            }`}
          >
            新規アカウント作成
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">
              ユーザーID（半角英数字・3〜20文字）
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="basho_1644"
              className="w-full px-3 py-2 rounded border bg-white/80 border-gray-300 text-black"
            />
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs font-bold mb-1">
                ペンネーム（表示名・省略時はID）
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="松尾芭蕉"
                className="w-full px-3 py-2 rounded border bg-white/80 border-gray-300 text-black"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold mb-1">
              パスワード（4文字以上）
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••"
              className="w-full px-3 py-2 rounded border bg-white/80 border-gray-300 text-black"
            />
          </div>

          {error && <p className="text-xs text-red-600 font-bold">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 rounded-lg font-bold text-white transition ${
              isBungo
                ? 'bg-[#8b3a3a] hover:bg-[#702d2d]'
                : 'bg-indigo-600 hover:bg-indigo-700'
            } disabled:opacity-50`}
          >
            {loading
              ? '処理中...'
              : isRegister
              ? 'IDとパスワードだけで登録'
              : 'ログイン'}
          </button>
        </form>
      </div>
    </div>
  );
}
