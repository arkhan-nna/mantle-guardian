'use client';

import { useState } from 'react';
import { useToast } from '../components/ToastProvider';

export default function ScannerPage() {
  const { addToast } = useToast();
  const [txHash, setTxHash] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const analyze = async () => {
    const hash = txHash.trim();
    if (!hash) return addToast('Enter a transaction hash', 'warning');
    if (!hash.startsWith('0x') || hash.length !== 66) return addToast('Invalid transaction hash format', 'warning');

    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/ai/analyze-tx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ txHash: hash }),
      });
      const json = await res.json();
      if (json.success) {
        setResult(json);
        addToast('Transaction analyzed', 'success');
      } else {
        addToast(json.error || 'Analysis failed', 'error');
      }
    } catch {
      addToast('Failed to analyze transaction', 'error');
    }
    setLoading(false);
  };

  const riskStyle = (level) => {
    if (level === 'SAFE') return 'risk-safe';
    if (level === 'CAUTION') return 'risk-caution';
    return 'risk-danger';
  };

  const typeStyle = (type) => {
    const map = {
      transfer: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      swap: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      approval: 'bg-warn/10 text-warn border-warn/20',
      contract_call: 'bg-brand/10 text-brand border-brand/20',
      contract_deploy: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
      failed: 'bg-danger/10 text-danger border-danger/20',
    };
    return map[type] || 'bg-gray-500/10 text-gray-400 border-gray-500/20';
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-white mb-1">Transaction Scanner</h1>
      <p className="text-gray-500 text-sm mb-6">Paste any Mantle transaction hash — AI explains what happened</p>

      {/* Input */}
      <div className="card mb-6">
        <div className="flex gap-3">
          <input
            type="text"
            className="input-field flex-1 font-mono text-sm"
            placeholder="0x... paste transaction hash"
            value={txHash}
            onChange={(e) => setTxHash(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && analyze()}
          />
          <button onClick={analyze} disabled={loading} className="btn-brand whitespace-nowrap">
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Analyzing...
              </span>
            ) : '🔍 Analyze'}
          </button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="space-y-5 fade-up">
          {/* Summary card */}
          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <h3 className="text-white font-bold">AI Analysis</h3>
              {result.analysis?.type && (
                <span className={`badge border ${typeStyle(result.analysis.type)}`}>{result.analysis.type}</span>
              )}
              {result.analysis?.riskLevel && (
                <span className={`badge border ${riskStyle(result.analysis.riskLevel)}`}>{result.analysis.riskLevel}</span>
              )}
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">{result.analysis?.summary}</p>
          </div>

          {/* Transaction details */}
          {result.analysis?.details && (
            <div className="card">
              <h3 className="text-white font-bold text-sm mb-3">Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-2 border-b border-surface-border">
                  <span className="text-gray-500">From</span>
                  <span className="text-white font-mono text-xs">{result.analysis.details.from}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-surface-border">
                  <span className="text-gray-500">To</span>
                  <span className="text-white font-mono text-xs">{result.analysis.details.to}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-surface-border">
                  <span className="text-gray-500">Value</span>
                  <span className="text-brand font-mono">{result.analysis.details.value}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-500">Action</span>
                  <span className="text-gray-300 text-right max-w-[60%]">{result.analysis.details.action}</span>
                </div>
              </div>
            </div>
          )}

          {/* Gas analysis */}
          {result.analysis?.gasAnalysis && (
            <div className="card">
              <h3 className="text-white font-bold text-sm mb-3">Gas Analysis</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Gas Used</p>
                  <p className="text-white font-mono text-sm">{result.analysis.gasAnalysis.used}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Efficiency</p>
                  <p className={`text-sm font-semibold ${
                    result.analysis.gasAnalysis.efficiency === 'Good' ? 'text-safe' :
                    result.analysis.gasAnalysis.efficiency === 'Wasted' ? 'text-danger' : 'text-gray-300'
                  }`}>{result.analysis.gasAnalysis.efficiency}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Est. Cost</p>
                  <p className="text-white text-sm">{result.analysis.gasAnalysis.costEstimate}</p>
                </div>
              </div>
            </div>
          )}

          {/* Failure reason */}
          {result.analysis?.failureReason && result.analysis.failureReason !== 'null' && (
            <div className="card severity-critical">
              <h3 className="text-danger font-bold text-sm mb-2">Failure Reason</h3>
              <p className="text-gray-300 text-sm leading-relaxed">{result.analysis.failureReason}</p>
            </div>
          )}

          {/* Security flags */}
          {result.analysis?.securityFlags?.length > 0 && (
            <div className="card">
              <h3 className="text-white font-bold text-sm mb-3">Security Flags</h3>
              <div className="space-y-2">
                {result.analysis.securityFlags.map((flag, i) => (
                  <div key={i} className="flex gap-2 text-sm">
                    <span className="text-warn">⚠</span>
                    <span className="text-gray-300">{flag}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendation */}
          {result.analysis?.recommendation && (
            <div className="card bg-brand/5 border-brand/20">
              <h3 className="text-brand font-bold text-sm mb-2">Recommendation</h3>
              <p className="text-gray-300 text-sm leading-relaxed">{result.analysis.recommendation}</p>
            </div>
          )}

          {/* Raw tx data */}
          {result.txInfo && (
            <details className="card cursor-pointer">
              <summary className="text-white font-bold text-sm">Raw Transaction Data</summary>
              <pre className="mt-3 text-xs text-gray-400 font-mono bg-surface rounded-xl p-4 overflow-x-auto">
                {JSON.stringify(result.txInfo, null, 2)}
              </pre>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
