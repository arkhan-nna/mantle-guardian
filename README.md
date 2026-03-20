# Mantle AI Guardian

### Your AI-powered wallet guardian.

> When AI Meets Mantle — Built for the Mantle Squad Bounty Program

**Mantle AI Guardian** is an AI-powered security tool that monitors wallet health, analyzes transactions, rescues stuck wallets, and provides real-time security insights — all specifically built for Mantle Network.

---

## The Problem

Mantle Network users face unique security challenges that no existing tool solves:

1. **Stuck Wallets** — Users bridge tokens (USDT, USDC, WETH) to Mantle but forget to bridge MNT for gas. Their tokens are trapped — visible but unmovable. Unlike Ethereum L2s that use ETH for gas, Mantle uses MNT, which confuses users who assume they need ETH.

2. **No Transaction Debugging** — When a transaction fails on Mantle, users see a cryptic error hash. There's no easy way to understand *why* it failed or what went wrong. Existing explorers show raw data, not explanations.

3. **Invisible Wallet Risks** — Users don't know their wallet is at risk until it's too late. Stale token approvals, suspicious contract interactions, and low gas balance are silent problems that need proactive detection.

4. **No Mantle-Specific Security Tool** — General blockchain security tools don't understand Mantle's unique characteristics: MNT gas token, L2-specific transaction patterns, Mantle DeFi protocols, or bridging risks.

**Target Users:**
- New Mantle users who bridge assets for the first time
- DeFi users interacting with Mantle protocols
- Users with stuck wallets (tokens but no MNT)
- Anyone wanting AI-powered security monitoring

---

## The Solution

Mantle AI Guardian provides four integrated tools:

### 1. Wallet Health Dashboard
Connect your wallet — AI instantly scans and reports:
- **MNT balance check** — Critical/Low/Sufficient gas status
- **Token inventory** — All ERC-20 tokens with risk flags
- **Transaction history** — Recent activity with success/fail tracking
- **AI Security Score** — 0-100 health rating with explanations
- **Actionable alerts** — Critical, warning, and info notifications

### 2. Wallet Rescue
The signature feature — rescue stuck wallets:
- **AI Diagnosis** — Understands exactly why the wallet is stuck
- **Rescue Plan** — Step-by-step instructions to unstick
- **Quick Rescue** — Send MNT directly to the stuck wallet from your connected wallet
- **Token Priority** — AI ranks which tokens to rescue first by value
- **Prevention Tips** — How to avoid getting stuck again
- **GuardianRescue.sol** — Community-funded gas station contract

### 3. Transaction Scanner
Paste any Mantle tx hash — AI explains everything:
- **Plain English summary** — What the transaction actually did
- **Transaction type** — Transfer, swap, approval, contract call, or failed
- **Gas analysis** — Efficiency rating and cost breakdown
- **Failure debugging** — If failed: WHY it failed and how to fix
- **Security flags** — Suspicious patterns, large approvals, risky contracts
- **Risk level** — SAFE / CAUTION / DANGER rating

### 4. AI Security Chat
24/7 AI assistant specialized in Mantle security:
- Wallet security best practices
- Token approval risks and revocation
- Transaction error debugging
- DeFi position health monitoring
- Mantle-specific issues (MNT gas, bridging, etc.)

---

## Mantle Integration

| Integration | Description |
|---|---|
| **Mantle Network** | All features operate on Mantle mainnet (Chain ID 5000) |
| **MNT Gas Token** | Core feature: detecting and rescuing wallets with no MNT |
| **Mantle RPC** | Direct RPC calls for real-time balance and transaction data |
| **Routescan API** | Etherscan-compatible API for Mantle transaction history |
| **Mantle Explorer** | Links to mantlescan.xyz for verification |
| **Mantle DeFi** | AI knows Agni, FusionX, Lendle, mETH, Pendle, Merchant Moe |

### Why This Only Works on Mantle

The **stuck wallet problem is Mantle-specific**. Because Mantle uses MNT (not ETH) for gas, users coming from Ethereum or other L2s (Arbitrum, Optimism, Base — all use ETH) don't realize they need a different token for gas. They bridge their assets but not MNT, and their tokens become trapped.

No other chain has this exact problem at this scale. AI Guardian solves it.

---

## Smart Contract: GuardianRescue.sol

A community-funded gas station for rescuing stuck wallets:

| Function | Description |
|---|---|
| `donate()` | Anyone can donate MNT to the rescue pool |
| `rescue(wallet)` | Send 0.01 MNT to a stuck wallet |
| `canRescue(wallet)` | Check if wallet is eligible (cooldown) |
| `getStatus()` | Pool balance, total rescues, stats |

Key design:
- 0.01 MNT per rescue (~100 transactions worth of gas)
- 1-day cooldown per wallet to prevent abuse
- Community-funded — anyone can donate
- Owner can adjust rescue amount and cooldown
- Emergency withdraw for owner

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 14 (App Router) |
| **Styling** | Tailwind CSS |
| **AI Engine** | OpenAI (GPT-4o Mini) |
| **Blockchain** | ethers.js v6 + Mantle RPC |
| **Explorer API** | Routescan (Etherscan-compatible) |
| **Smart Contract** | Solidity ^0.8.20 |
| **Chain** | Mantle Network (Chain ID 5000) |

---

## Getting Started

### Prerequisites
- Node.js v18+
- An OpenAI API key (get one at [platform.openai.com](https://platform.openai.com))
- MetaMask browser extension

### Installation

```bash
git clone https://github.com/user/mantle-ai-guardian.git
cd mantle-ai-guardian
npm install
```

### Configuration

Create `.env.local`:

```
OPENAI_API_KEY=your_openai_api_key_here
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
mantle-ai-guardian/
├── app/
│   ├── layout.js                # Root layout with top navbar
│   ├── page.js                  # Dashboard (hero + wallet overview)
│   ├── globals.css              # Tailwind + custom styles
│   ├── monitor/page.js          # Deep wallet security monitor
│   ├── rescue/page.js           # Stuck wallet rescue tool
│   ├── scanner/page.js          # Transaction analyzer
│   ├── chat/page.js             # AI security chat
│   ├── components/
│   │   ├── Navbar.jsx           # Top navigation bar
│   │   ├── WalletProvider.jsx   # MetaMask wallet context
│   │   └── ToastProvider.jsx    # Toast notifications
│   └── api/
│       ├── ai/
│       │   ├── analyze-tx/      # AI transaction analysis
│       │   ├── monitor/         # AI wallet health scan
│       │   ├── rescue-plan/     # AI rescue plan generator
│       │   └── chat/            # AI security assistant
│       └── chain/
│           ├── balance/         # MNT + token balances
│           ├── transactions/    # Transaction history
│           └── tokens/          # Token list
├── lib/
│   ├── openai.js                # OpenAI client
│   ├── mantle.js                # Mantle RPC + Explorer helpers
│   └── constants.js             # AI prompts, thresholds
├── contracts/
│   └── GuardianRescue.sol       # Community rescue gas station
└── package.json
```

---

## How AI Was Used

| Area | AI Role | Human Role |
|---|---|---|
| **Wallet Monitor** | Analyze balances, txns, tokens → generate health report | Designed scoring system and alert thresholds |
| **TX Scanner** | Parse raw tx data → explain in plain English | Designed analysis categories and risk levels |
| **Rescue Plan** | Diagnose stuck wallet → generate step-by-step rescue | Identified the stuck wallet problem on Mantle |
| **Security Chat** | Answer Mantle-specific security questions | Crafted system prompts and knowledge base |
| **Smart Contract** | Not used — contract written by hand | Full design, anti-abuse mechanisms |
| **UI/UX** | Not used | All visual design and interaction patterns |

---

## License

MIT

---

**Built for the Mantle ecosystem. Your wallet, guarded by AI.**
