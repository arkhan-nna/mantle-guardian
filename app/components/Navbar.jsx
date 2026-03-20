'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useWallet } from './WalletProvider';

const NAV = [
  { href: '/', label: 'Dashboard' },
  { href: '/monitor', label: 'Monitor' },
  { href: '/rescue', label: 'Rescue' },
  { href: '/scanner', label: 'TX Scanner' },
  { href: '/chat', label: 'AI Chat' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { address, shortAddress, isMantle, isConnecting, connect, disconnect, switchToMantle } = useWallet();

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-surface/80 backdrop-blur-xl border-b border-surface-border">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand to-brand-dark flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <span className="text-white font-bold text-sm">AI Guardian</span>
            <span className="text-[9px] text-gray-600 font-mono ml-1.5">MANTLE</span>
          </div>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-1">
          {NAV.map((item) => {
            const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className={`nav-link ${active ? 'active' : ''}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Wallet */}
        <div className="flex items-center gap-3">
          {address ? (
            <>
              {!isMantle && (
                <button onClick={switchToMantle} className="text-xs text-warn bg-warn/10 border border-warn/20 px-3 py-1.5 rounded-lg hover:bg-warn/20 transition-all">
                  Switch to Mantle
                </button>
              )}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-raised rounded-xl border border-surface-border">
                <div className={`w-2 h-2 rounded-full ${isMantle ? 'bg-safe' : 'bg-warn'}`} />
                <span className="text-xs text-gray-300 font-mono">{shortAddress}</span>
              </div>
              <button onClick={disconnect} className="text-xs text-gray-500 hover:text-gray-300 transition-colors">
                ✕
              </button>
            </>
          ) : (
            <button onClick={() => connect && connect()} disabled={isConnecting} className="btn-brand text-xs px-4 py-2">
              {isConnecting ? 'Connecting...' : 'Connect Wallet'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
