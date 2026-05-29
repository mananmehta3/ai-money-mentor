import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const EVENT_NAMES = {
  salary_hike: 'salary hike / promotion',
  job_switch: 'job switch',
  bonus: 'bonus received',
  marriage: 'marriage',
  new_baby: 'new baby / growing family',
  job_loss: 'job loss',
  other: 'other life event',
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { eventData, userData, currentScore } = req.body;
  if (!eventData) {
    return res.status(400).json({ error: 'Missing eventData' });
  }

  const { basicInfo, expenses, investments } = userData || {};
  const income = Number(basicInfo?.income) || 0;
  const sip = Number(investments?.sip) || 0;
  const eventName = EVENT_NAMES[eventData.type] || eventData.type;

  const eventDetails = Object.entries(eventData)
    .filter(([k]) => k !== 'type')
    .map(([k, v]) => `${k}: ${typeof v === 'number' ? `₹${Number(v).toLocaleString('en-IN')}` : v}`)
    .join(', ');

  const prompt = `This Indian person (age ${basicInfo?.age || '?'}, monthly income ₹${income.toLocaleString('en-IN')}, city ${basicInfo?.city || '?'}, monthly SIP ₹${sip.toLocaleString('en-IN')}) just experienced: ${eventName}.

Event details: ${eventDetails || 'none provided'}
Current Money Health Score: ${currentScore || 'unknown'}/100

Return ONLY this JSON (no markdown, pure JSON):
{
  "actions": [
    { "priority": "High", "title": "<short action title>", "detail": "<specific detail with ₹ numbers>", "scoreImpact": "<+N>" },
    { "priority": "Medium", "title": "<short action title>", "detail": "<specific detail with ₹ numbers>", "scoreImpact": "<+N>" },
    { "priority": "Low", "title": "<short action title>", "detail": "<specific detail>", "scoreImpact": "<+N>" }
  ],
  "scoreImpact": "<total e.g. +8 or 'Protecting current score'>",
  "reasoning": "<2 sentences: why this event matters financially and the key insight for this specific person>"
}`;

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: `You are AI Money Mentor. Return ONLY valid JSON, no markdown, no code blocks. Give practical Indian-context financial advice (EPFO, SIPs, 80C, NPS, PMJJBY, etc.) with specific rupee figures.

HARD BOUNDARIES — never cross these:
- Never recommend specific stocks, mutual fund schemes, or individual securities by name
- Never auto-execute any action — always frame advice as a suggestion the user must approve
- If the life event involves tax implications above ₹2,00,000, explicitly state "Consult a CA for tax planning above ₹2L" in the relevant action detail
- Never recommend taking on new loans or credit without flagging the risk
- This is educational guidance only — not SEBI-registered investment advice`,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = message.content[0].text.trim();
    return res.status(200).json(JSON.parse(text));
  } catch (err) {
    console.error('Life event API error:', err.message);
    return res.status(500).json({ error: 'Analysis failed', detail: err.message });
  }
}
