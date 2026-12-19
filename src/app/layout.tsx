import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: '63 Angels Booking Guide',
  description: '六本木兩間劇場的演出行事曆、表演者與座位預約指南'
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="zh-Hant"><body>{children}</body></html>;
}
