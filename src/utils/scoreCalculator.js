// Local fallback score calculator used when the API is unavailable
export function calculateLocalScore(userData) {
  const { basicInfo, expenses, investments, protection } = userData;

  const income = Number(basicInfo.income) || 50000;
  const totalExpenses =
    (Number(expenses.rent) || 0) +
    (Number(expenses.other) || 0) +
    (Number(expenses.family) || 0);
  const sip = Number(investments.sip) || 0;

  // Emergency fund: target = 6 months of expenses
  const months = Number(protection.emergencyMonths) || 0;
  const emergencyScore = Math.min(10, Math.round((months / 6) * 10));

  // Insurance
  const insuranceScore =
    (protection.hasHealth ? 5 : 0) + (protection.hasTerm ? 5 : 0);

  // Investments: 20% of income → score 10
  const sipRatio = income > 0 ? sip / income : 0;
  const investmentScore = Math.min(10, Math.round(sipRatio * 50));

  // Debt health: expenses < 50% income
  const expenseRatio = income > 0 ? totalExpenses / income : 1;
  const debtScore = expenseRatio < 0.4 ? 9 : expenseRatio < 0.6 ? 6 : 3;

  // Tax efficiency
  const taxScore = investments.ppf || sip > 0 ? 6 : 3;

  // Retirement: starting early + investing
  const age = Number(basicInfo.age) || 30;
  const retirementScore = age < 30 && sip > 0 ? 7 : age < 35 && sip > 0 ? 5 : 3;

  const dims = {
    emergencyFund: {
      score: emergencyScore,
      label: 'Emergency Fund',
      icon: '🛡️',
      action: `Build your emergency fund to cover 6 months of expenses (₹${(totalExpenses * 6).toLocaleString('en-IN')}).`,
    },
    insurance: {
      score: insuranceScore,
      label: 'Insurance',
      icon: '🏥',
      action: 'Get comprehensive health insurance (₹10L+) and a term plan (20× annual income).',
    },
    investments: {
      score: investmentScore,
      label: 'Investments',
      icon: '📈',
      action: `Increase your SIP to ₹${Math.round(income * 0.2).toLocaleString('en-IN')}/month (20% of income).`,
    },
    debtHealth: {
      score: debtScore,
      label: 'Debt Health',
      icon: '💳',
      action: 'Keep total EMIs and fixed expenses below 50% of your take-home income.',
    },
    taxEfficiency: {
      score: taxScore,
      label: 'Tax Efficiency',
      icon: '📊',
      action: 'Maximise Section 80C deductions via ELSS, PPF, or NPS to save up to ₹46,800 in tax.',
    },
    retirement: {
      score: retirementScore,
      label: 'Retirement',
      icon: '🌅',
      action: 'Start a dedicated NPS or mutual fund SIP targeting 15× your annual income by retirement.',
    },
  };

  const overallScore = Math.round(
    Object.values(dims).reduce((sum, d) => sum + d.score, 0) / 6 * 10
  );

  const weakest = Object.entries(dims).sort((a, b) => a[1].score - b[1].score)[0];

  return {
    overallScore,
    dimensions: dims,
    topAction: dims[weakest[0]].action,
    reasoning: `Your score of ${overallScore}/100 reflects your current financial snapshot. ${weakest[1].label} is your biggest growth area. Small consistent actions in the next 90 days can move your score significantly.`,
  };
}

export function getScoreColor(score) {
  if (score >= 80) return { text: 'text-emerald-400', bg: 'bg-emerald-500', border: 'border-emerald-500', hex: '#10b981' };
  if (score >= 60) return { text: 'text-green-400', bg: 'bg-green-500', border: 'border-green-500', hex: '#22c55e' };
  if (score >= 40) return { text: 'text-amber-400', bg: 'bg-amber-500', border: 'border-amber-500', hex: '#f59e0b' };
  return { text: 'text-red-400', bg: 'bg-red-500', border: 'border-red-500', hex: '#ef4444' };
}

export function getScoreLabel(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Needs Work';
}

export function calculateDataConfidence(userData) {
  const { basicInfo, expenses, investments, protection, goals } = userData;
  let score = 0;
  const sources = [];

  if (Number(basicInfo.income) > 0) { score += 25; sources.push('income'); }
  if (Number(expenses.rent) > 0 || Number(expenses.other) > 0) { score += 20; sources.push('expenses'); }
  if (Number(investments.sip) > 0) { score += 15; sources.push('SIP'); }
  if (Number(protection.emergencyMonths) > 0) { score += 15; sources.push('emergency fund'); }
  if (protection.hasHealth || protection.hasTerm) { score += 10; sources.push('insurance'); }
  if (goals && goals.length > 0) { score += 15; sources.push('goals'); }

  return { confidence: Math.min(95, score), sources };
}

export function getDimColor(score) {
  if (score >= 8) return 'bg-emerald-500';
  if (score >= 6) return 'bg-green-500';
  if (score >= 4) return 'bg-amber-500';
  return 'bg-red-500';
}
