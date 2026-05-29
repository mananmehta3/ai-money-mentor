import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { userData } = req.body;
  if (!userData) {
    return res.status(400).json({ error: 'Missing userData' });
  }

  const { basicInfo, expenses, investments, protection, goals, goalTimelines } = userData;
  const income = Number(basicInfo.income) || 0;
  const rent = Number(expenses.rent) || 0;
  const otherExpenses = Number(expenses.other) || 0;
  const family = Number(expenses.family) || 0;
  const sip = Number(investments.sip) || 0;
  const stocks = Number(investments.stocks) || 0;
  const fd = Number(investments.fd) || 0;

  const prompt = `Analyze this Indian person's financial health and return ONLY a JSON object. No extra text, no markdown, no code blocks.

Data:
- Monthly income: ₹${income.toLocaleString('en-IN')}
- Monthly rent/EMI: ₹${rent.toLocaleString('en-IN')}
- Other fixed expenses: ₹${otherExpenses.toLocaleString('en-IN')}
- Family obligations: ₹${family.toLocaleString('en-IN')}
- Monthly SIP: ₹${sip.toLocaleString('en-IN')}
- Stock/MF portfolio: ₹${stocks.toLocaleString('en-IN')}
- FD balance: ₹${fd.toLocaleString('en-IN')}
- PPF/NPS enrolled: ${investments.ppf ? 'Yes' : 'No'}
- Emergency fund: ${protection.emergencyMonths} months of expenses
- Health insurance: ${protection.hasHealth ? 'Yes' : 'No'}
- Term insurance: ${protection.hasTerm ? 'Yes' : 'No'}
- Age: ${basicInfo.age}, City: ${basicInfo.city}, Employment: ${basicInfo.employment}
- Goals: ${goals.map((g) => `${g} (${goalTimelines?.[g] || '3–5 yrs'})`).join(', ')}

Return EXACTLY this JSON structure (no markdown, pure JSON):
{
  "overallScore": <number 0-100>,
  "dimensions": {
    "emergencyFund": { "score": <0-10>, "action": "<one specific actionable sentence with ₹ numbers>" },
    "insurance": { "score": <0-10>, "action": "<one specific actionable sentence>" },
    "investments": { "score": <0-10>, "action": "<one specific actionable sentence with ₹ numbers>" },
    "debtHealth": { "score": <0-10>, "action": "<one specific actionable sentence>" },
    "taxEfficiency": { "score": <0-10>, "action": "<one specific actionable sentence>" },
    "retirement": { "score": <0-10>, "action": "<one specific actionable sentence>" }
  },
  "topAction": "<The single most impactful action this person can take right now, with specific ₹ numbers>",
  "reasoning": "<2-3 sentences explaining the overall score, focusing on their biggest strength and weakness>"
}`;

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: `You are AI Money Mentor, a personal finance advisor for young Indians. Analyze financial data and return ONLY valid JSON — no markdown, no code blocks, no extra text whatsoever. Be specific with Indian Rupee amounts and practical advice tailored to India (SIPs, PPF, NPS, 80C deductions, etc.).

HARD BOUNDARIES — never cross these:
- Never recommend specific stocks, mutual fund schemes, or individual securities by name (e.g. do not say "buy Reliance" or "invest in HDFC Flexi Cap")
- Never auto-execute any action — always frame advice as a suggestion the user must approve
- Always assume the user will verify advice with a CA or RIA before acting
- If tax liability exceeds ₹2,00,000, explicitly recommend consulting a Chartered Accountant
- This is educational analysis only — not SEBI-registered investment advice`,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = message.content[0].text.trim();
    const scoreData = JSON.parse(text);

    // Enrich with labels and icons
    const enriched = {
      ...scoreData,
      dimensions: {
        emergencyFund: { ...scoreData.dimensions.emergencyFund, label: 'Emergency Fund', icon: '🛡️' },
        insurance: { ...scoreData.dimensions.insurance, label: 'Insurance', icon: '🏥' },
        investments: { ...scoreData.dimensions.investments, label: 'Investments', icon: '📈' },
        debtHealth: { ...scoreData.dimensions.debtHealth, label: 'Debt Health', icon: '💳' },
        taxEfficiency: { ...scoreData.dimensions.taxEfficiency, label: 'Tax Efficiency', icon: '📊' },
        retirement: { ...scoreData.dimensions.retirement, label: 'Retirement', icon: '🌅' },
      },
    };

    return res.status(200).json(enriched);
  } catch (err) {
    console.error('Claude API error:', err.message);
    return res.status(500).json({ error: 'Analysis failed', detail: err.message });
  }
}
