import { calculateLocalScore } from '../utils/scoreCalculator.js';

export async function analyzeFinancialHealth(userData) {
  try {
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userData }),
    });

    if (!res.ok) throw new Error(`API error ${res.status}`);
    const data = await res.json();

    // Ensure dimension objects have label/icon from local defaults
    const localFallback = calculateLocalScore(userData);
    const merged = { ...data };
    Object.keys(localFallback.dimensions).forEach((key) => {
      if (merged.dimensions[key]) {
        merged.dimensions[key].label = localFallback.dimensions[key].label;
        merged.dimensions[key].icon = localFallback.dimensions[key].icon;
      }
    });
    return merged;
  } catch (err) {
    console.warn('API unavailable, using local score calculator:', err.message);
    return calculateLocalScore(userData);
  }
}

export async function analyzeLifeEvent(eventData, userData, currentScore) {
  try {
    const res = await fetch('/api/life-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventData, userData, currentScore }),
    });
    if (!res.ok) throw new Error(`API error ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Life event API unavailable, using fallback:', err.message);
    return getFallbackEventPlan(eventData);
  }
}

function getFallbackEventPlan(eventData) {
  const plans = {
    salary_hike: {
      actions: [
        { priority: 'High', title: 'Boost your SIP immediately', detail: 'Allocate 50% of the salary increase to SIP before lifestyle inflation kicks in.', scoreImpact: '+4' },
        { priority: 'Medium', title: 'Top up your emergency fund', detail: 'Ensure 6 months of new expenses are covered in a liquid fund.', scoreImpact: '+2' },
        { priority: 'Low', title: 'Review your tax strategy', detail: 'Higher income may push you into a new slab — check 80C & NPS limits.', scoreImpact: '+1' },
      ],
      scoreImpact: '+7',
      reasoning: 'A salary hike is the best wealth-building trigger. The key is to invest the increase before adjusting your lifestyle.',
    },
    job_switch: {
      actions: [
        { priority: 'High', title: 'Transfer your EPF / gratuity', detail: 'Initiate EPF transfer within 30 days to avoid tax and maintain continuity.', scoreImpact: '+3' },
        { priority: 'Medium', title: 'Review your insurance coverage', detail: 'Company health insurance may lapse. Get personal health cover bridging the gap.', scoreImpact: '+2' },
        { priority: 'Low', title: 'Update your SIP mandate', detail: 'Ensure SIPs are linked to your personal account, not the salary account that may close.', scoreImpact: '+1' },
      ],
      scoreImpact: '+6',
      reasoning: 'Job switches create financial gaps. Acting on these 3 steps in the first 30 days protects your financial health.',
    },
    marriage: {
      actions: [
        { priority: 'High', title: 'Combine and review financial goals', detail: 'Sit with your partner to align on a shared 5-year financial plan.', scoreImpact: '+3' },
        { priority: 'Medium', title: 'Increase insurance coverage', detail: 'Add your spouse to health insurance and review term plan sum assured.', scoreImpact: '+3' },
        { priority: 'Low', title: 'Create a joint emergency fund', detail: 'Target 6 months of combined household expenses.', scoreImpact: '+2' },
      ],
      scoreImpact: '+8',
      reasoning: 'Marriage is a major financial life event. Aligning early prevents conflicts and accelerates wealth-building.',
    },
    new_baby: {
      actions: [
        { priority: 'High', title: 'Start a child education SIP today', detail: 'A ₹2,000/month SIP in a flexicap fund can grow to ₹12L by the time your child turns 18.', scoreImpact: '+4' },
        { priority: 'Medium', title: 'Increase your term insurance cover', detail: 'With a dependent, your term cover should be 20× annual income.', scoreImpact: '+3' },
        { priority: 'Low', title: 'Create a will', detail: 'Nominate beneficiaries for all accounts and investments.', scoreImpact: '+2' },
      ],
      scoreImpact: '+9',
      reasoning: 'A new baby changes your financial responsibilities significantly. These steps protect your family\'s future.',
    },
    bonus: {
      actions: [
        { priority: 'High', title: 'Clear high-interest debt first', detail: 'Use the bonus to pay off credit card debt or personal loans (18-24% interest).', scoreImpact: '+5' },
        { priority: 'Medium', title: 'Invest in a lump-sum fund', detail: 'Put 40% in a Balanced Advantage Fund via lump-sum — markets reward patience.', scoreImpact: '+3' },
        { priority: 'Low', title: 'Top up your PPF account', detail: 'PPF allows ₹1.5L per year — tax-free, guaranteed returns.', scoreImpact: '+1' },
      ],
      scoreImpact: '+9',
      reasoning: 'Bonuses are wealth acceleration opportunities. Prioritise debt elimination over investing for maximum financial health impact.',
    },
    job_loss: {
      actions: [
        { priority: 'High', title: 'Pause non-essential SIPs temporarily', detail: 'Preserve cash. You can pause SIPs without penalty and resume when income is stable.', scoreImpact: '0' },
        { priority: 'High', title: 'Activate emergency fund immediately', detail: 'Use your emergency fund for essential expenses only. Avoid credit card debt.', scoreImpact: '0' },
        { priority: 'Medium', title: 'File for EPF withdrawal or advance', detail: 'You can withdraw 75% of EPF after 1 month of unemployment.', scoreImpact: '+1' },
      ],
      scoreImpact: 'Protecting current score',
      reasoning: 'Job loss is a financial emergency. The priority is capital preservation. Focus on landing your next role within 3 months.',
    },
  };

  const other = {
    actions: [
      { priority: 'High', title: 'Review your financial goals', detail: 'Any major life change is the right moment to revisit your 1-year and 5-year financial plan.', scoreImpact: '+2' },
      { priority: 'Medium', title: 'Check your emergency fund adequacy', detail: 'Ensure you still have 6 months of expenses saved before making new commitments.', scoreImpact: '+2' },
      { priority: 'Low', title: 'Update your insurance nominations', detail: 'Life changes often mean beneficiary details need updating across all policies and accounts.', scoreImpact: '+1' },
    ],
    scoreImpact: '+5',
    reasoning: 'Every significant life change is a financial inflection point. Taking stock of your money situation now prevents costly surprises later.',
  };

  return plans[eventData.type] || other;
}
