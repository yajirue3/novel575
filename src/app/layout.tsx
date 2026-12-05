import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/components/AppUI';

export const metadata: Metadata = {
  title: '五七五文庫 - 川柳で紡ぐ小説サイト',
  description: 'すべての物語を五・七・五の川柳で綴る小説投稿・リレー創作プラットフォーム',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
