'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useWallet } from './components/WalletProvider';
import { useToast } from './components/ToastProvider';

export default function DashboardPage() {
  const { address, isMantle, connect } = useWallet();
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);

  // Auto-load wallet data when connected
  useEffect(() => {
    if (!address) return;
    setLoading(true);
    Promise.all([
      fetch('/api/chain/balance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ address }) }).then((r) => r.json()),
      fetch('/api/chain/transactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ address, count: 10 }) }).then((r) => r.json()),
    ])
      .then(([balRes, txRes]) => {
        setData({
          mntBalance: balRes.mntBalance || '0',
          tokens: balRes.tokens || [],
          transactions: txRes.transactions || [],
          tokenTransfers: txRes.tokenTransfers || [],
        });
      })
      .catch(() => addToast('Failed to load wallet data', 'error'))
      .finally(() => setLoading(false));
  }, [address]);

  const runAIScan = async () => {
    if (!data) return;
    setScanning(true);
    try {
      const res = await fetch('/api/ai/monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, ...data }),
      });
      const json = await res.json();
      if (json.success) {
        setReport(json.report);
        addToast('AI security scan complete', 'success');
      } else {
        addToast(json.error || 'Scan failed', 'error');
      }
    } catch {
      addToast('AI scan failed', 'error');
    }
    setScanning(false);
  };

  const healthColor = (h) => h === 'HEALTHY' ? '#22c55e' : h === 'WARNING' ? '#eab308' : h === 'DANGER' ? '#ef4444' : '#6b7280';

  // Not connected state
  if (!address) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Hero */}
        <section className="text-center py-20">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand/10 border border-brand/20 text-brand text-xs font-semibold mb-6">
            <span className="w-2 h-2 rounded-full bg-brand pulse-ring" />
            Mantle Network Security
          </div>
          <h1 className="text-5xl font-extrabold text-white leading-tight mb-5">
            Your AI-powered
            <br />
            <span className="text-brand">wallet guardian.</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-xl mx-auto mb-10 leading-relaxed">
            Monitor wallet health, analyze transactions, rescue stuck wallets, and get AI security insights — all on Mantle Network.
          </p>
          <button onClick={() => connect && connect()} className="btn-brand text-base px-10 py-4">
            Connect Wallet to Start
          </button>
        </section>

        {/* Feature cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          {[
            { icon: '🛡️', title: 'Health Monitor', desc: 'AI scans your wallet and flags risks in real-time', href: '/monitor' },
            { icon: '🚑', title: 'Rescue', desc: 'Unstick wallets with no MNT for gas', href: '/rescue' },
            { icon: '🔍', title: 'TX Scanner', desc: 'Paste any tx hash — AI explains what happened', href: '/scanner' },
            { icon: '💬', title: 'AI Chat', desc: 'Ask anything about Mantle security', href: '/chat' },
          ].map((f) => (
            <Link key={f.title} href={f.href} className="card group hover:-translate-y-0.5 transition-all duration-200">
              <div className="text-2xl mb-3">{f.icon}</div>
              <h3 className="text-white font-bold text-sm mb-1 group-hover:text-brand transition-colors">{f.title}</h3>
              <p className="text-gray-500 text-xs leading-relaxed">{f.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  // Connected — Dashboard
  return (
    <div className="max-w-6xl mx-auto px-6 py-8 fade-up">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">Wallet overview and AI security analysis</p>
        </div>
        <button onClick={runAIScan} disabled={scanning || !data} className="btn-brand">
          {scanning ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Scanning...
            </span>
          ) : '🛡️ Run AI Scan'}
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Loading wallet data...</p>
        </div>
      ) : data ? (
        <div className="space-y-6">
          {/* Stats row */}
          <div className="grid grid-cols-4 gap-4">
            <div className="stat-card">
              <div className="absolute top-0 right-0 w-20 h-20 bg-brand/5 rounded-full blur-[40px]" />
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">MNT Balance</p>
              <p className="text-2xl font-bold text-white font-mono">{parseFloat(data.mntBalance).toFixed(4)}</p>
              <p className={`text-xs mt-1 ${parseFloat(data.mntBalance) < 0.01 ? 'text-danger' : parseFloat(data.mntBalance) < 0.1 ? 'text-warn' : 'text-safe'}`}>
                {parseFloat(data.mntBalance) < 0.01 ? '⚠ Critical — cannot pay gas' : parseFloat(data.mntBalance) < 0.1 ? '⚠ Low gas balance' : '✓ Sufficient for gas'}
              </p>
            </div>
            <div className="stat-card">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Tokens</p>
              <p className="text-2xl font-bold text-white">{data.tokens.length}</p>
              <p className="text-xs text-gray-500 mt-1">ERC-20 tokens found</p>
            </div>
            <div className="stat-card">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Transactions</p>
              <p className="text-2xl font-bold text-white">{data.transactions.length}</p>
              <p className="text-xs text-gray-500 mt-1">Recent activity</p>
            </div>
            <div className="stat-card">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Token Transfers</p>
              <p className="text-2xl font-bold text-white">{data.tokenTransfers.length}</p>
              <p className="text-xs text-gray-500 mt-1">Recent transfers</p>
            </div>
          </div>

          {/* AI Report */}
          {report && (
            <div className="card fade-up">
              <div className="flex items-start gap-6">
                {/* Health ring */}
                <div className="flex-shrink-0">
                  <div
                    className="health-ring"
                    style={{ '--ring-color': healthColor(report.overallHealth), '--ring-pct': `${report.healthScore || 50}%` }}
                  >
                    <div className="health-ring-inner">
                      <span className="text-2xl font-bold text-white">{report.healthScore || '?'}</span>
                      <span className="text-[10px] text-gray-500">/ 100</span>
                    </div>
                  </div>
                  <p className={`text-center text-xs font-semibold mt-2 ${report.overallHealth === 'HEALTHY' ? 'text-safe' : report.overallHealth === 'WARNING' ? 'text-warn' : 'text-danger'}`}>
                    {report.overallHealth}
                  </p>
                </div>

                <div className="flex-1">
                  <h3 className="text-white font-bold mb-2">AI Security Report</h3>
                  <p className="text-gray-400 text-sm leading-relaxed mb-4">{report.summary}</p>

                  {/* Alerts */}
                  {report.alerts?.length > 0 && (
                    <div className="space-y-2 mb-4">
                      {report.alerts.map((alert, i) => (
                        <div key={i} className={`px-4 py-3 rounded-xl border border-surface-border bg-surface severity-${alert.severity}`}>
                          <p className="text-white text-sm font-semibold">{alert.title}</p>
                          <p className="text-gray-400 text-xs mt-0.5">{alert.description}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Recommendations */}
                  {report.recommendations?.length > 0 && (
                    <div>
                      <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">Recommendations</h4>
                      <ul className="space-y-1">
                        {report.recommendations.map((r, i) => (
                          <li key={i} className="text-sm text-gray-300 flex gap-2">
                            <span className="text-brand">→</span> {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Recent Transactions */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-bold text-sm">Recent Transactions</h3>
              <Link href="/scanner" className="text-xs text-brand hover:underline">Analyze TX →</Link>
            </div>
            {data.transactions.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-6">No transactions found</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-gray-500 uppercase tracking-wider border-b border-surface-border">
                      <th className="text-left py-2 px-2">Hash</th>
                      <th className="text-left py-2 px-2">From/To</th>
                      <th className="text-right py-2 px-2">Value (MNT)</th>
                      <th className="text-center py-2 px-2">Status</th>
                      <th className="text-right py-2 px-2">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.transactions.slice(0, 8).map((tx) => (
                      <tr key={tx.hash} className="border-b border-surface-border/50 hover:bg-surface-raised/50 transition-colors">
                        <td className="py-2.5 px-2 font-mono text-brand">{tx.hash?.slice(0, 10)}...</td>
                        <td className="py-2.5 px-2 font-mono text-gray-400">
                          {tx.from?.toLowerCase() === address?.toLowerCase() ? `→ ${tx.to?.slice(0, 8)}...` : `← ${tx.from?.slice(0, 8)}...`}
                        </td>
                        <td className="py-2.5 px-2 text-right text-white font-mono">
                          {tx.value ? (parseFloat(tx.value) / 1e18).toFixed(4) : '0'}
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <span className={`badge ${tx.isError === '1' ? 'risk-danger' : 'risk-safe'}`}>
                            {tx.isError === '1' ? 'Failed' : 'Success'}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-right text-gray-500">
                          {tx.timeStamp ? new Date(tx.timeStamp * 1000).toLocaleString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-3 gap-4">
            <Link href="/monitor" className="card group text-center hover:-translate-y-0.5">
              <div className="text-2xl mb-2">🛡️</div>
              <h3 className="text-white font-semibold text-sm group-hover:text-brand transition-colors">Deep Monitor</h3>
              <p className="text-gray-500 text-xs mt-1">Full security analysis</p>
            </Link>
            <Link href="/rescue" className="card group text-center hover:-translate-y-0.5">
              <div className="text-2xl mb-2">🚑</div>
              <h3 className="text-white font-semibold text-sm group-hover:text-brand transition-colors">Rescue Wallet</h3>
              <p className="text-gray-500 text-xs mt-1">Unstick no-gas wallets</p>
            </Link>
            <Link href="/scanner" className="card group text-center hover:-translate-y-0.5">
              <div className="text-2xl mb-2">🔍</div>
              <h3 className="text-white font-semibold text-sm group-hover:text-brand transition-colors">TX Scanner</h3>
              <p className="text-gray-500 text-xs mt-1">AI transaction analysis</p>
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
