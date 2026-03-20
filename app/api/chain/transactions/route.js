import { NextResponse } from 'next/server';
import { getRecentTransactions, getTokenTransfers } from '@/lib/mantle';

export async function POST(req) {
  try {
    const { address, count = 20 } = await req.json();
    if (!address) return NextResponse.json({ error: 'Address required' }, { status: 400 });

    const [txns, tokenTxns] = await Promise.all([
      getRecentTransactions(address, count).catch(() => []),
      getTokenTransfers(address, count).catch(() => []),
    ]);

    return NextResponse.json({
      success: true,
      transactions: Array.isArray(txns) ? txns : [],
      tokenTransfers: Array.isArray(tokenTxns) ? tokenTxns : [],
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
