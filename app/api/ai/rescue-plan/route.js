import { NextResponse } from 'next/server';
import openai, { MODEL } from '@/lib/openai';
import { GUARDIAN_PROMPT } from '@/lib/constants';

export async function POST(req) {
  try {
    const { stuckAddress, mntBalance, tokens, problem } = await req.json();

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: `${GUARDIAN_PROMPT}

A user has a stuck wallet on Mantle. This usually means they have tokens but not enough MNT to pay for gas.
Generate a rescue plan based on their situation.

Common stuck wallet scenarios on Mantle:
1. User bridged tokens but forgot to bridge MNT for gas
2. User received tokens but has zero MNT
3. User spent all MNT and can't move remaining tokens
4. User wants to consolidate dust tokens

Solutions:
- Send small amount of MNT from another wallet (0.01 MNT = ~100 transactions)
- Use a gas station / faucet if available
- Batch transactions to minimize gas usage
- Prioritize which tokens to rescue first (by value)

Respond in EXACT JSON format (no markdown, no code blocks):
{
  "diagnosis": "What's wrong with this wallet",
  "severity": "critical | moderate | low",
  "rescuePlan": {
    "steps": [
      {
        "step": 1,
        "action": "What to do",
        "details": "Detailed instructions",
        "estimatedGas": "MNT cost estimate"
      }
    ],
    "totalEstimatedCost": "Total MNT needed",
    "totalEstimatedUSD": "USD estimate"
  },
  "tokensToRescue": [
    {
      "token": "symbol",
      "priority": "high | medium | low",
      "reason": "why this priority"
    }
  ],
  "preventionTips": ["How to avoid this in the future"],
  "alternativeSolutions": ["Other options if primary plan doesn't work"]
}`,
        },
        {
          role: 'user',
          content: `Rescue this stuck wallet:
Address: ${stuckAddress}
MNT Balance: ${mntBalance}
Tokens: ${JSON.stringify(tokens || [])}
User's description: ${problem || 'Wallet is stuck, cannot send transactions'}`,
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
      parsed = { raw, diagnosis: 'Could not parse rescue plan' };
    }

    return NextResponse.json({ success: true, plan: parsed });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
