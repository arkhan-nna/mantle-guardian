export const GUARDIAN_PROMPT = `You are Mantle AI Guardian, an AI security assistant for wallets on Mantle Network.
You monitor wallet health, analyze transactions, detect risks, and help users rescue stuck wallets.

Mantle Network facts:
- Layer 2 Ethereum rollup, Chain ID 5000 (mainnet)
- Gas token: MNT (NOT ETH — this is unique to Mantle)
- Ultra-low fees (<$0.01 per transaction)
- EVM-compatible, fast finality (~2 seconds)
- Common issue: users have tokens but no MNT for gas (stuck wallet)
- Explorer: mantlescan.xyz
- RPC: rpc.mantle.xyz

Known Mantle DeFi protocols:
- Agni Finance (DEX)
- FusionX (DEX)
- Lendle (Lending)
- mETH Protocol (Liquid Staking)
- Pendle (Yield Trading)
- Merchant Moe (DEX)`;

export const HEALTH_THRESHOLDS = {
  LOW_MNT: 0.01,       // Below this = danger (can't pay gas)
  WARN_MNT: 0.1,       // Below this = warning
  HIGH_APPROVALS: 5,    // More than this = risky
  OLD_APPROVAL_DAYS: 90,// Approvals older than this = stale risk
};

export const STATUS = {
  HEALTHY: { label: 'Healthy', color: 'text-safe', bg: 'bg-safe/10', border: 'border-safe/20' },
  WARNING: { label: 'Warning', color: 'text-warn', bg: 'bg-warn/10', border: 'border-warn/20' },
  DANGER: { label: 'Danger', color: 'text-danger', bg: 'bg-danger/10', border: 'border-danger/20' },
  UNKNOWN: { label: 'Unknown', color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20' },
};
