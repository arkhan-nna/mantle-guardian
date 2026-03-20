'use client';

import { useState } from 'react';
import { useWallet } from '../components/WalletProvider';
import { useToast } from '../components/ToastProvider';

export default function RescuePage() {
  const { address } = useWallet();
  const { addToast } = useToast();
  const [stuckAddress, setStuckAddress] = useState('');
  const [problem, setProblem] = useState('');
  const [loading, setLoading] = useState(false);
  const [walletData, setWalletData] = useState(null);
  const [plan, setPlan] = useState(null);
  const [sendAmount, setSendAmount] = useState('0.01');
  const [sending, setSending] = useState(false);

  const diagnose = async () => {
    const addr = stuckAddress.trim();
    if (!addr) return addToast('Enter the stuck wallet address', 'warning');
    setLoading(true);
    setPlan(null);

    try {
      const balRes = await fetch('/api/chain/balance', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ address: addr }),
      }).then((r) => r.json());

      const wd = { mntBalance: balRes.mntBalance || '0', tokens: balRes.tokens || [] };
      setWalletData(wd);

      const res = await fetch('/api/ai/rescue-plan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stuckAddress: addr, ...wd, problem }),
      });
      const json = await res.json();
      if (json.success) {
        setPlan(json.plan);
        addToast('Rescue plan generated', 'success');
      } else {
        addToast(json.error || 'Failed', 'error');
      }
    } catch {
      addToast('Diagnosis failed', 'error');
    }
    setLoading(false);
  };

  const sendRescueMNT = async () => {
    if (!address) return addToast('Connect your wallet first', 'warning');
    if (!stuckAddress.trim()) return addToast('Enter stuck wallet address', 'warning');
    if (typeof window === 'undefined' || !window.ethereum) return addToast('MetaMask required', 'error');

    setSending(true);
    try {
      const { ethers } = await import('ethers');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const tx = await signer.sendTransaction({
        to: stuckAddress.trim(),
        value: ethers.parseEther(sendAmount),
      });
      addToast(`Rescue TX sent: ${tx.hash.slice(0, 16)}...`, 'success');
      await tx.wait();
      addToast('Rescue MNT delivered!', 'success');
    } catch (err) {
      addToast(err.message?.slice(0, 80) || 'Send failed', 'error');
    }
    setSending(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-white mb-1">Wallet Rescue</h1>
      <p className="text-gray-500 text-sm mb-6">
        Rescue stuck wallets that have tokens but no MNT for gas
      </p>

      {/* Input */}
      <div className="card mb-6 space-y-4">
        <div>
          <label className="label">Stuck Wallet Address</label>
          <input
            type="text"
            className="input-field font-mono"
            placeholder="0x... address that is stuck"
            value={stuckAddress}
            onChange={(e) => setStuckAddress(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Describe the Problem (optional)</label>
          <textarea
            className="textarea-field min-h-[80px]"
            placeholder="e.g., I bridged USDT to Mantle but forgot to bridge MNT for gas. Now I can't move my tokens."
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
          />
        </div>
        <button onClick={diagnose} disabled={loading} className="btn-brand">
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Diagnosing...
            </span>
          ) : '🚑 Diagnose & Generate Rescue Plan'}
        </button>
      </div>

      {/* Wallet Status */}
      {walletData && (
        <div className="card mb-6 fade-up">
          <h3 className="text-white font-bold text-sm mb-3">Wallet Status</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface rounded-xl p-4 border border-surface-border">
              <p className="text-xs text-gray-500 mb-1">MNT Balance</p>
              <p className={`text-xl font-bold font-mono ${parseFloat(walletData.mntBalance) < 0.01 ? 'text-danger' : 'text-safe'}`}>
                {parseFloat(walletData.mntBalance).toFixed(6)} MNT
              </p>
              {parseFloat(walletData.mntBalance) < 0.01 && (
                <p className="text-danger text-xs mt-1">⚠ Cannot pay for gas</p>
              )}
            </div>
            <div className="bg-surface rounded-xl p-4 border border-surface-border">
              <p className="text-xs text-gray-500 mb-1">Tokens Found</p>
              <p className="text-xl font-bold text-white">{walletData.tokens.length}</p>
              {walletData.tokens.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {walletData.tokens.slice(0, 5).map((t, i) => (
                    <span key={i} className="text-[10px] bg-surface-raised px-2 py-0.5 rounded text-gray-400">{t.symbol || t.tokenSymbol || '???'}</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Rescue — Send MNT */}
      {walletData && parseFloat(walletData.mntBalance) < 0.01 && (
        <div className="card mb-6 border-brand/20 bg-brand/5 fade-up">
          <h3 className="text-brand font-bold text-sm mb-3">⚡ Quick Rescue — Send MNT</h3>
          <p className="text-gray-400 text-xs mb-4">
            Send a small amount of MNT from your connected wallet to the stuck wallet so it can pay for gas.
          </p>
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="label">Amount (MNT)</label>
              <input
                type="text"
                className="input-field font-mono"
                value={sendAmount}
                onChange={(e) => setSendAmount(e.target.value)}
              />
              <p className="text-xs text-gray-600 mt-1">0.01 MNT = ~100 transactions on Mantle</p>
            </div>
            <button onClick={sendRescueMNT} disabled={sending || !address} className="btn-brand">
              {sending ? 'Sending...' : `Send ${sendAmount} MNT`}
            </button>
          </div>
          {!address && <p className="text-xs text-warn mt-2">Connect your wallet to send rescue MNT</p>}
        </div>
      )}

      {/* AI Rescue Plan */}
      {plan && (
        <div className="space-y-5 fade-up">
          {/* Diagnosis */}
          <div className="card">
            <div className="flex items-center gap-3 mb-3">
              <h3 className="text-white font-bold text-sm">AI Diagnosis</h3>
              <span className={`badge ${plan.severity === 'critical' ? 'risk-danger' : plan.severity === 'moderate' ? 'risk-caution' : 'risk-safe'}`}>
                {plan.severity}
              </span>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">{plan.diagnosis}</p>
          </div>

          {/* Step-by-step plan */}
          {plan.rescuePlan?.steps?.length > 0 && (
            <div className="card">
              <h3 className="text-white font-bold text-sm mb-4">Rescue Steps</h3>
              <div className="space-y-4">
                {plan.rescuePlan.steps.map((step, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center text-brand text-xs font-bold">
                      {step.step || i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-white text-sm font-semibold">{step.action}</p>
                      <p className="text-gray-400 text-xs mt-0.5 leading-relaxed">{step.details}</p>
                      {step.estimatedGas && (
                        <p className="text-xs text-gray-600 mt-1 font-mono">Gas: {step.estimatedGas}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {plan.rescuePlan.totalEstimatedCost && (
                <div className="mt-4 pt-4 border-t border-surface-border flex justify-between text-sm">
                  <span className="text-gray-500">Total estimated cost:</span>
                  <span className="text-white font-mono">{plan.rescuePlan.totalEstimatedCost}</span>
                </div>
              )}
            </div>
          )}

          {/* Tokens to rescue */}
          {plan.tokensToRescue?.length > 0 && (
            <div className="card">
              <h3 className="text-white font-bold text-sm mb-3">Token Priority</h3>
              <div className="space-y-2">
                {plan.tokensToRescue.map((t, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-2.5 bg-surface rounded-xl border border-surface-border">
                    <span className="text-white text-sm font-mono">{t.token}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-500 text-xs">{t.reason}</span>
                      <span className={`badge ${t.priority === 'high' ? 'risk-danger' : t.priority === 'medium' ? 'risk-caution' : 'risk-safe'}`}>
                        {t.priority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Prevention tips */}
          {plan.preventionTips?.length > 0 && (
            <div className="card">
              <h3 className="text-white font-bold text-sm mb-3">Prevention Tips</h3>
              <ul className="space-y-2">
                {plan.preventionTips.map((t, i) => (
                  <li key={i} className="text-sm text-gray-300 flex gap-2">
                    <span className="text-safe">✓</span> {t}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
