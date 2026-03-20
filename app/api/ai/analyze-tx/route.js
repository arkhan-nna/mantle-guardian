import { NextResponse } from 'next/server';
import openai, { MODEL } from '@/lib/openai';
import { GUARDIAN_PROMPT } from '@/lib/constants';
import { getTransaction, getTransactionReceipt } from '@/lib/mantle';

export async function POST(req) {
  try {
    const { txHash } = await req.json();
    if (!txHash) return NextResponse.json({ error: 'Transaction hash required' }, { status: 400 });

    let txData = null;
    let receipt = null;
    let txError = null;

    try {
      [txData, receipt] = await Promise.all([
        getTransaction(txHash),
        getTransactionReceipt(txHash),
      ]);
    } catch (err) {
      txError = err.message;
    }

    const txInfo = txData ? {
      hash: txData.hash,
      from: txData.from,
      to: txData.to,
      value: txData.value?.toString(),
      gasLimit: txData.gasLimit?.toString(),
      gasPrice: txData.gasPrice?.toString(),
      nonce: txData.nonce,
      data: txData.data?.slice(0, 200),
      status: receipt?.status,
      gasUsed: receipt?.gasUsed?.toString(),
      logs: receipt?.logs?.length || 0,
    } : { error: txError || 'Transaction not found' };

    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: `${GUARDIAN_PROMPT}

Analyze the following Mantle transaction. Explain:
1. What this transaction does in simple terms
2. Who sent it, who received it, and how much
3. Gas usage efficiency
4. If it failed — explain WHY it likely failed
5. Any security concerns (suspicious contract calls, large approvals, etc.)
6. Risk level: SAFE, CAUTION, or DANGER

Respond in EXACT JSON format (no markdown, no code blocks):
{
  "summary": "One sentence plain English summary",
  "type": "transfer | swap | approval | contract_call | contract_deploy | failed | unknown",
  "details": {
    "from": "address",
    "to": "address",
    "value": "human readable value",
    "action": "What exactly happened"
  },
  "gasAnalysis": {
    "used": "gas used",
    "efficiency": "Good | Normal | High | Wasted",
    "costEstimate": "estimated cost in USD"
  },
  "failureReason": "null or reason if failed",
  "securityFlags": ["list of any concerns"],
  "riskLevel": "SAFE | CAUTION | DANGER",
  "recommendation": "What the user should know or do"
}`,
        },
        {
          role: 'user',
          content: `Analyze this Mantle transaction:\n${JSON.stringify(txInfo, null, 2)}`,
        },
      ],
      temperature: 0.2,
      max_tokens: 1500,
    });

    const raw = completion.choices[0].message.content;
    let parsed;
    try {
      parsed = JSON.parse(raw.replace(/```json?\n?/g, '').replace(/```/g, '').trim());
    } catch {
      parsed = { raw, summary: 'Could not parse AI response' };
    }

    return NextResponse.json({ success: true, txInfo, analysis: parsed });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
