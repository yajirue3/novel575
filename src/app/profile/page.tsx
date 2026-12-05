'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp, Avatar } from '@/components/AppUI';
import { Camera } from 'lucide-react';

export default function ProfilePage() {
  const { user, setUser, theme } = useApp();
  const isBungo = theme === 'bungo';
  const router = useRouter();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setBio(user.bio || '');
      setPreview(user.avatarUrl);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="mb-4">ログインが必要です</p>
        <button
          onClick={() => router.push('/auth')}
          className="px-4 py-2 rounded bg-stone-800 text-white text-sm"
        >
          ログイン画面へ
        </button>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');

    const formData = new FormData();
    formData.append('displayName', displayName);
    formData.append('bio', bio);
    if (file) formData.append('avatar', file);

    const res = await fetch('/api/user/profile', {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    setSaving(false);

    if (res.ok) {
      setUser(data.user);
      setMsg('プロフィールを更新しました！');
    } else {
      setMsg(data.error || '更新に失敗しました');
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <div
        className={`p-6 rounded-xl border ${
          isBungo
            ? 'bg-[#fbf9f4] border-[#d5cbb8]'
            : 'bg-white border-gray-200 shadow-sm'
        }`}
      >
        <h1 className="text-lg font-bold mb-6">プロフィール・アイコン設定</h1>

        <form onSubmit={handleSave} className="space-y-5">
          {/* アイコンアップロード */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative">
              <Avatar url={preview} name={displayName || user.username} size="lg" />
              <label className="absolute bottom-0 right-0 p-1.5 rounded-full bg-stone-800 text-white cursor-pointer hover:bg-stone-700 shadow">
                <Camera className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
            <span className="text-xs opacity-60">ID: @{user.username}</span>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">ペンネーム（表示名）</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3 py-2 rounded border bg-white border-gray-300 text-black"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">自己紹介</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="好きなジャンルや意気込みなど"
              className="w-full px-3 py-2 rounded border bg-white border-gray-300 text-black"
            />
          </div>

          {msg && <p className="text-xs font-bold text-emerald-700">{msg}</p>}

          <button
            type="submit"
            disabled={saving}
            className={`w-full py-2.5 rounded-lg font-bold text-white ${
              isBungo
                ? 'bg-[#8b3a3a] hover:bg-[#702d2d]'
                : 'bg-indigo-600 hover:bg-indigo-700'
            } disabled:opacity-50`}
          >
            {saving ? 'アップロード・保存中...' : '保存する'}
          </button>
        </form>
      </div>
    </div>
  );
}
