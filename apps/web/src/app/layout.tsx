import Footer from '@/components/Footer';
import '@/styles/globals.css';
import { type ReactNode } from 'react';
import { ClientLayout } from './ClientLayout';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" data-scroll-behavior="smooth">
      <body>
        <ClientLayout>
          <div className="flex min-h-screen flex-col">
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ClientLayout>
      </body>
    </html>
  );
}
