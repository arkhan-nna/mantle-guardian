'use client';

import { useState } from 'react';
import { useWallet } from '../components/WalletProvider';
import { useToast } from '../components/ToastProvider';

export default function MonitorPage() {
  const { address } = useWallet();
  const { addToast } = useToast();
  const [targetAddress, setTargetAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [report, setReport] = useState(null);

  const scan = async () => {
    const addr = targetAddress.trim() || address;
    if (!addr) return addToast('Enter a wallet address or connect wallet', 'warning');
    setLoading(true);
    setReport(null);

    try {
      // Fetch wallet data
      const [balRes, txRes] = await Promise.all([
        fetch('/api/chain/balance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ address: addr }) }).then((r) => r.json()),
        fetch('/api/chain/transactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ address: addr, count: 20 }) }).then((r) => r.json()),
      ]);

      const walletData = {
        mntBalance: balRes.mntBalance || '0',
        tokens: balRes.tokens || [],
        transactions: txRes.transactions || [],
        tokenTransfers: txRes.tokenTransfers || [],
      };
      setData(walletData);

      // Run AI analysis
      const aiRes = await fetch('/api/ai/monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: addr, ...walletData }),
      });
      const aiJson = await aiRes.json();
      if (aiJson.success) {
        setReport(aiJson.report);
        addToast('Security scan complete', 'success');
      } else {
        addToast(aiJson.error || 'AI analysis failed', 'error');
      }
    } catch {
      addToast('Scan failed', 'error');
    }
    setLoading(false);
  };

  const healthColor = (h) => h === 'HEALTHY' ? '#22c55e' : h === 'WARNING' ? '#eab308' : '#ef4444';

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-white mb-1">Wallet Monitor</h1>
      <p className="text-gray-500 text-sm mb-6">Deep AI security analysis for any Mantle wallet</p>

      {/* Input */}
      <div className="card mb-6">
        <div className="flex gap-3">
          <input
            type="text"
            className="input-field flex-1 font-mono"
            placeholder={address ? `${address.slice(0, 20)}... (your wallet)` : '0x... Enter any Mantle wallet address'}
            value={targetAddress}
            onChange={(e) => setTargetAddress(e.target.value)}
          />
          <button onClick={scan} disabled={loading} className="btn-brand whitespace-nowrap">
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Scanning...
              </span>
            ) : '🛡️ Scan Wallet'}
          </button>
        </div>
        {address && !targetAddress && (
          <p className="text-xs text-gray-600 mt-2">Leave empty to scan your connected wallet</p>
        )}
      </div>

      {/* Results */}
      {report && (
        <div className="space-y-5 fade-up">
          {/* Health overview */}
          <div className="card">
            <div className="flex items-center gap-6">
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
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-white font-bold text-lg">Health: {report.overallHealth}</h2>
                  <span className={`badge ${report.overallHealth === 'HEALTHY' ? 'risk-safe' : report.overallHealth === 'WARNING' ? 'risk-caution' : 'risk-danger'}`}>
                    {report.healthScore}/100
                  </span>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed">{report.summary}</p>
              </div>
            </div>
          </div>

          {/* Alerts */}
          {report.alerts?.length > 0 && (
            <div className="card">
              <h3 className="text-white font-bold text-sm mb-3">Alerts ({report.alerts.length})</h3>
              <div className="space-y-2">
                {report.alerts.map((alert, i) => (
                  <div key={i} className={`px-4 py-3 rounded-xl bg-surface border border-surface-border severity-${alert.severity}`}>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold uppercase ${alert.severity === 'critical' ? 'text-danger' : alert.severity === 'warning' ? 'text-warn' : 'text-blue-400'}`}>
                        {alert.severity}
                      </span>
                      <span className="text-white text-sm font-semibold">{alert.title}</span>
                    </div>
                    <p className="text-gray-400 text-xs mt-1">{alert.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gas Status */}
          {report.gasStatus && (
            <div className="card">
              <h3 className="text-white font-bold text-sm mb-3">Gas Status</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Level</p>
                  <span className={`badge ${report.gasStatus.level === 'sufficient' ? 'risk-safe' : report.gasStatus.level === 'low' ? 'risk-caution' : 'risk-danger'}`}>
                    {report.gasStatus.level}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">MNT Balance</p>
                  <p className="text-white font-mono text-sm">{report.gasStatus.mntBalance}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Est. TX Remaining</p>
                  <p className="text-white font-mono text-sm">~{report.gasStatus.estimatedTxRemaining}</p>
                </div>
              </div>
              {report.gasStatus.recommendation && (
                <p className="text-gray-400 text-xs mt-3 flex gap-2"><span className="text-brand">→</span>{report.gasStatus.recommendation}</p>
              )}
            </div>
          )}

          {/* Activity */}
          {report.activityAnalysis && (
            <div className="card">
              <h3 className="text-white font-bold text-sm mb-3">Activity Analysis</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Frequency</p>
                  <p className="text-white text-sm capitalize">{report.activityAnalysis.frequency}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Last Activity</p>
                  <p className="text-white text-sm">{report.activityAnalysis.lastActivity}</p>
                </div>
              </div>
              {report.activityAnalysis.suspiciousPatterns?.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-danger mb-1">Suspicious Patterns</p>
                  <ul className="space-y-1">
                    {report.activityAnalysis.suspiciousPatterns.map((p, i) => (
                      <li key={i} className="text-xs text-gray-400 flex gap-2"><span className="text-danger">⚠</span>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Recommendations */}
          {report.recommendations?.length > 0 && (
            <div className="card">
              <h3 className="text-white font-bold text-sm mb-3">Recommendations</h3>
              <div className="space-y-2">
                {report.recommendations.map((r, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <span className="text-brand font-bold">{i + 1}.</span>
                    <span className="text-gray-300">{r}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
