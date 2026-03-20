import { NextResponse } from 'next/server';
import openai, { MODEL } from '@/lib/openai';
import { GUARDIAN_PROMPT } from '@/lib/constants';

export async function POST(req) {
  try {
    const { messages } = await req.json();

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: `${GUARDIAN_PROMPT}

Help users with:
1. Wallet security best practices on Mantle
2. Understanding transaction errors and failures
3. Rescuing stuck wallets (no MNT for gas)
4. Token approval risks and revocation
5. DeFi position health monitoring
6. Gas optimization on Mantle
7. Detecting suspicious transactions
8. Understanding Mantle-specific issues (MNT gas, bridging, etc.)

Be concise, actionable, and security-focused. Use markdown formatting.
When giving instructions, be specific to Mantle Network (Chain ID 5000, MNT gas token).`,
        },
        ...messages,
      ],
      temperature: 0.4,
      max_tokens: 1500,
    });

    return NextResponse.json({ success: true, result: completion.choices[0].message.content });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
