import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Data Insights Chat',
  description: 'Chat with your data to get insights quickly.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <header className="header">
            <div className="brand">Data Insights Chat</div>
            <p className="subtitle">Chat with data, get answers instantly.</p>
          </header>
          <main className="content">{children}</main>
          <footer className="footer">Built with Next.js 14 and Express</footer>
        </div>
      </body>
    </html>
  );
}
