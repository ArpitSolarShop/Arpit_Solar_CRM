import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Alpha CRM | Premium Telecalling",
  description: "Next-generation distributed CRM for high-performance telecalling teams.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <main className="h-screen flex flex-col overflow-hidden">
          <header className="border-b border-zinc-200 p-6 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-50 shrink-0">
            <h1 className="text-xl font-bold tracking-tighter uppercase text-black">Project Alpha</h1>
            <nav className="flex space-x-8 text-xs uppercase tracking-widest text-zinc-500">
              <Link href="/" className="hover:text-black transition-colors">Dashboard</Link>
              <Link href="/leads" className="hover:text-black transition-colors">Leads</Link>
              <a href="#" className="hover:text-black transition-colors">Analytics</a>
              <a href="#" className="hover:text-black transition-colors">Settings</a>
            </nav>
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 rounded-full bg-zinc-100 border border-zinc-200"></div>
            </div>
          </header>
          
          <div className="flex-grow relative h-full">
            {children}
          </div>


          <footer className="border-t border-zinc-100 p-6 bg-zinc-50/50">
            <div className="flex justify-between items-center max-w-7xl mx-auto">
              <p className="text-[10px] text-zinc-400 uppercase tracking-widest">© 2026 Project Alpha CRM. In-house Design & Tech.</p>
              <div className="flex space-x-6 text-[10px] uppercase tracking-widest text-zinc-400">
                <a href="#" className="hover:text-black transition-colors">Privacy</a>
                <a href="#" className="hover:text-black transition-colors">Terms</a>
                <a href="#" className="hover:text-black transition-colors">Support</a>
              </div>
            </div>
          </footer>
        </main>
      </body>
    </html>
  );
}
