import { NextResponse } from 'next/server';
import openai, { MODEL } from '@/lib/openai';
import { GUARDIAN_PROMPT } from '@/lib/constants';

export async function POST(req) {
  try {
    const { address, mntBalance, tokens, transactions, tokenTransfers } = await req.json();

    const walletData = {
      address,
      mntBalance,
      tokenCount: tokens?.length || 0,
      tokens: (tokens || []).slice(0, 10).map((t) => ({
        name: t.name || t.tokenName,
        symbol: t.symbol || t.tokenSymbol,
        balance: t.balance,
        decimals: t.decimals,
      })),
      recentTxCount: transactions?.length || 0,
      recentTxSample: (transactions || []).slice(0, 5).map((tx) => ({
        hash: tx.hash,
        from: tx.from,
        to: tx.to,
        value: tx.value,
        isError: tx.isError,
        functionName: tx.functionName,
        timeStamp: tx.timeStamp,
      })),
      tokenTransferCount: tokenTransfers?.length || 0,
    };

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: `${GUARDIAN_PROMPT}

Analyze this Mantle wallet's health and security. Provide a comprehensive security report.

Respond in EXACT JSON format (no markdown, no code blocks):
{
  "overallHealth": "HEALTHY | WARNING | DANGER",
  "healthScore": 85,
  "summary": "One paragraph summary of wallet state",
  "alerts": [
    {
      "severity": "critical | warning | info",
      "title": "Alert title",
      "description": "What's wrong and what to do"
    }
  ],
  "gasStatus": {
    "level": "sufficient | low | critical",
    "mntBalance": "balance",
    "estimatedTxRemaining": 100,
    "recommendation": "advice"
  },
  "activityAnalysis": {
    "frequency": "active | moderate | inactive | dormant",
    "lastActivity": "description",
    "suspiciousPatterns": ["any unusual patterns"]
  },
  "tokenAnalysis": {
    "totalTokens": 0,
    "riskTokens": ["any suspicious tokens"],
    "recommendation": "advice"
  },
  "recommendations": [
    "List of actionable security recommendations"
  ]
}`,
        },
        {
          role: 'user',
          content: `Analyze this Mantle wallet:\n${JSON.stringify(walletData, null, 2)}`,
        },
      ],
      temperature: 0.2,
      max_tokens: 2000,
    });

    const raw = completion.choices[0].message.content;
    let parsed;
    try {
      parsed = JSON.parse(raw.replace(/```json?\n?/g, '').replace(/```/g, '').trim());
    } catch {
      parsed = { raw, overallHealth: 'UNKNOWN' };
    }

    return NextResponse.json({ success: true, report: parsed });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
