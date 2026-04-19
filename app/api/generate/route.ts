import { NextRequest, NextResponse } from 'next/server';

let _clientPromise: Promise<any> | null = null;

async function getClient() {
  if (!_clientPromise) {
    _clientPromise = (async () => {
      const { default: OpenAI } = await import('openai');
      return new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        baseURL: 'https://api.deepseek.com/v1',
      });
    })();
  }
  return _clientPromise;
}

export async function POST(req: NextRequest) {
  try {
    const { inputs } = await req.json();
    const holdings = inputs?.holdings || '';
    const targetAllocation = inputs?.targetAllocation || '';
    const riskTolerance = inputs?.riskTolerance || '';

    const prompt = `You are a professional investment portfolio manager. Analyze the following portfolio and provide rebalancing suggestions:

Current Holdings: ${holdings}
Target Allocation: ${targetAllocation || 'Not specified'}
Risk Tolerance: ${riskTolerance || 'Not specified'}

Provide:
1. Current portfolio analysis (asset classes, diversification)
2. Specific rebalancing actions needed (buy/sell recommendations)
3. Tax-loss harvesting opportunities if applicable
4. Deviation analysis from target allocation with percentages
5. Priority rebalancing steps ranked by impact
6. Risk-adjusted recommendations
7. Long-term considerations

Be specific with numbers and percentages. Format clearly.`;

    const client = await getClient();
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
    });
    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
