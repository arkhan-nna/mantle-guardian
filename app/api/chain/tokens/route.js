import { NextResponse } from 'next/server';
import { getTokenBalances } from '@/lib/mantle';

export async function POST(req) {
  try {
    const { address } = await req.json();
    if (!address) return NextResponse.json({ error: 'Address required' }, { status: 400 });

    const tokens = await getTokenBalances(address);

    return NextResponse.json({
      success: true,
      tokens: Array.isArray(tokens) ? tokens : [],
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
