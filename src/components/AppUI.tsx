'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Feather, BookOpen, Smartphone, PenTool, User, LogOut } from 'lucide-react';

export type UserInfo = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio?: string | null;
};

type AppContextType = {
  user: UserInfo | null;
  setUser: (u: UserInfo | null) => void;
  theme: 'bungo' | 'sns';
  toggleTheme: () => void;
};

const AppContext = createContext<AppContextType>({
  user: null,
  setUser: () => {},
  theme: 'bungo',
  toggleTheme: () => {},
});

export const useApp = () => useContext(AppContext);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [theme, setTheme] = useState<'bungo' | 'sns'>('bungo');

  useEffect(() => {
    const saved = localStorage.getItem('senryu_theme') as 'bungo' | 'sns' | null;
    if (saved) setTheme(saved);
    fetch('/api/auth/logout')
      .then((r) => r.json())
      .then((d) => setUser(d.user || null));
  }, []);

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('senryu_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'bungo' ? 'sns' : 'bungo'));

  return (
    <AppContext.Provider value={{ user, setUser, theme, toggleTheme }}>
      <Header />
      <main className="max-w-4xl mx-auto px-3 sm:px-4 py-5">{children}</main>
    </AppContext.Provider>
  );
}

function Header() {
  const { user, setUser, theme, toggleTheme } = useApp();
  const router = useRouter();
  const isBungo = theme === 'bungo';

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  };

  return (
    <header
      className={`sticky top-0 z-20 border-b transition-colors ${
        isBungo
          ? 'bg-[#efe9d9]/95 border-[#d5cbb8] text-[#2c2520]'
          : 'bg-white/95 border-gray-200 text-gray-900'
      } backdrop-blur`}
    >
      <div className="max-w-4xl mx-auto px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
        <Link
          href="/"
          className="flex items-center gap-1.5 font-bold text-base sm:text-lg tracking-wider whitespace-nowrap shrink-0"
        >
          <Feather className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
          <span>五七五文庫</span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            onClick={toggleTheme}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border transition whitespace-nowrap ${
              isBungo
                ? 'bg-[#2c2520] text-[#f7f4eb] border-[#2c2520]'
                : 'bg-indigo-600 text-white border-indigo-600'
            }`}
          >
            {isBungo ? (
              <>
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>文豪</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5 shrink-0" />
                <span>SNS</span>
              </>
            )}
          </button>

          {user ? (
            <>
              <Link
                href="/novels/new"
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
                  isBungo
                    ? 'bg-[#8b3a3a] text-white hover:bg-[#702d2d]'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                <PenTool className="w-3.5 h-3.5 shrink-0" />
                <span>詠む</span>
              </Link>
              <Link href="/profile" className="shrink-0">
                <Avatar url={user.avatarUrl} name={user.displayName} size="sm" />
              </Link>
              <button
                onClick={handleLogout}
                className="p-1.5 opacity-60 hover:opacity-100 shrink-0"
                title="ログアウト"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap ${
                isBungo
                  ? 'border-[#2c2520] hover:bg-[#2c2520] hover:text-[#f7f4eb]'
                  : 'border-gray-300 hover:bg-gray-100'
              }`}
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>ログイン</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function Avatar({
  url,
  name,
  size = 'md',
}: {
  url: string | null | undefined;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims = size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-20 h-20 text-2xl' : 'w-10 h-10 text-sm';
  if (url) {
    return (
      <img
        src={url}
        alt={name}
        className={`${dims} rounded-full object-cover border border-black/10 shrink-0`}
      />
    );
  }
  return (
    <div
      className={`${dims} rounded-full bg-stone-700 text-stone-100 flex items-center justify-center font-bold shrink-0`}
    >
      {name.slice(0, 1)}
    </div>
  );
}

export function SenryuInput({
  kami,
  naka,
  shimo,
  onChange,
}: {
  kami: string;
  naka: string;
  shimo: string;
  onChange: (field: 'kami' | 'naka' | 'shimo', val: string) => void;
}) {
  const { theme } = useApp();
  const isBungo = theme === 'bungo';
  const inputStyle = `w-full px-3 py-2 rounded border text-base outline-none ${
    isBungo
      ? 'bg-[#fbf9f4] border-[#cbbba0] focus:border-[#8b3a3a]'
      : 'bg-white border-gray-300 focus:border-indigo-500'
  }`;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
      <div>
        <div className="flex justify-between text-xs mb-1 opacity-75">
          <span>上五（目安5音）</span>
          <span className={kami.length === 5 ? 'text-emerald-600 font-bold' : ''}>{kami.length}文字</span>
        </div>
        <input
          type="text"
          value={kami}
          onChange={(e) => onChange('kami', e.target.value)}
          placeholder="古池や"
          className={inputStyle}
        />
      </div>
      <div>
        <div className="flex justify-between text-xs mb-1 opacity-75">
          <span>中七（目安7音）</span>
          <span className={naka.length === 7 ? 'text-emerald-600 font-bold' : ''}>{naka.length}文字</span>
        </div>
        <input
          type="text"
          value={naka}
          onChange={(e) => onChange('naka', e.target.value)}
          placeholder="蛙飛びこむ"
          className={inputStyle}
        />
      </div>
      <div>
        <div className="flex justify-between text-xs mb-1 opacity-75">
          <span>下五（目安5音）</span>
          <span className={shimo.length === 5 ? 'text-emerald-600 font-bold' : ''}>{shimo.length}文字</span>
        </div>
        <input
          type="text"
          value={shimo}
          onChange={(e) => onChange('shimo', e.target.value)}
          placeholder="水の音"
          className={inputStyle}
        />
      </div>
    </div>
  );
}
