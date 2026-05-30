import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "CobraGang — Private Media Discovery",
  description:
    "A personal, sandboxed media discovery and streaming front-end. TMDB-powered, ad-network-isolated.",
  robots: { index: false, follow: false },
};

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="en" className="dark">
    <body className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 glass">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent to-purple-500 shadow-glow" />
            <span className="font-semibold tracking-tight text-lg">CobraGang</span>
          </Link>
          <nav className="text-sm text-ink-300 flex gap-6">
            <Link href="/" className="hover:text-ink-100 transition">Discover</Link>
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink-100 transition"
            >
              Data: TMDB
            </a>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-white/5 mt-16">
        <div className="mx-auto max-w-7xl px-6 py-6 text-xs text-ink-400 flex justify-between">
          <span>Personal use. Metadata from TMDB. Players are sandboxed third-party iframes.</span>
          <span>v0.1</span>
        </div>
      </footer>
    </body>
  </html>
);

export default RootLayout;
