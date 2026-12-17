/**
 * Educational quantitative modeling engine for ETF & multi-asset portfolio mechanics.
 * Strictly algorithmic & educational — not financial advice.
 */

export function simulateCompoundDca({
  initialCapital,
  monthlyContribution,
  annualGrossReturn,
  expenseRatio,
  annualInflation = 0.02,
  years
}) {
  if (years <= 0 || !Number.isInteger(years)) {
    throw new Error('years must be a positive integer.');
  }
  if (initialCapital < 0 || monthlyContribution < 0 || expenseRatio < 0) {
    throw new Error('Capital, contribution, and expense ratio must be non-negative.');
  }

  const netAnnualRate = annualGrossReturn - expenseRatio;
  const monthlyGross = Math.pow(1 + annualGrossReturn, 1 / 12) - 1;
  const monthlyNet = Math.pow(1 + netAnnualRate, 1 / 12) - 1;
  const months = years * 12;

  let grossBalance = initialCapital;
  let netBalance = initialCapital;

  for (let m = 0; m < months; m++) {
    grossBalance = (grossBalance + monthlyContribution) * (1 + monthlyGross);
    netBalance = (netBalance + monthlyContribution) * (1 + monthlyNet);
  }

  const totalContributed = initialCapital + monthlyContribution * months;
  const inflationFactor = Math.pow(1 + annualInflation, years);
  const realNetPurchasingPower = netBalance / inflationFactor;

  return {
    years,
    totalContributed: round2(totalContributed),
    grossNominalValue: round2(grossBalance),
    netNominalValue: round2(netBalance),
    feeDragAmount: round2(grossBalance - netBalance),
    realPurchasingPower: round2(realNetPurchasingPower)
  };
}

/**
 * Calculate cumulative return, annualized volatility, downside deviation,
 * Sortino ratio, Calmar ratio, historical 95% VaR, and maximum drawdown.
 *
 * @param {number[]} returns Periodic decimal returns
 * @param {number} [periodsPerYear=12]
 * @param {number} [annualRiskFreeRate=0]
 */
export function calculateRiskMetrics(returns, periodsPerYear = 12, annualRiskFreeRate = 0) {
  if (!Array.isArray(returns) || returns.length < 2) {
    throw new Error('At least two periodic return observations are required.');
  }

  let wealth = 1;
  let peak = 1;
  let maxDrawdown = 0;

  for (const r of returns) {
    wealth *= 1 + r;
    if (wealth > peak) peak = wealth;
    const dd = (peak - wealth) / peak;
    if (dd > maxDrawdown) maxDrawdown = dd;
  }

  const mean = returns.reduce((acc, r) => acc + r, 0) / returns.length;
  const variance =
    returns.reduce((acc, r) => acc + Math.pow(r - mean, 2), 0) / (returns.length - 1);
  const periodicVol = Math.sqrt(variance);
  const annualizedVol = periodicVol * Math.sqrt(periodsPerYear);

  const periodicRf = Math.pow(1 + annualRiskFreeRate, 1 / periodsPerYear) - 1;
  const downsideSq =
    returns.reduce((acc, r) => acc + Math.pow(Math.min(0, r - periodicRf), 2), 0) / returns.length;
  const annualizedDownsideDev = Math.sqrt(downsideSq) * Math.sqrt(periodsPerYear);

  const annualizedReturn = Math.pow(wealth, periodsPerYear / returns.length) - 1;
  const excessReturn = annualizedReturn - annualRiskFreeRate;
  const returnToVolatility = annualizedVol > 0 ? excessReturn / annualizedVol : 0;
  const sortinoRatio = annualizedDownsideDev > 0 ? excessReturn / annualizedDownsideDev : 0;
  const calmarRatio = maxDrawdown > 0 ? annualizedReturn / maxDrawdown : 0;

  const sorted = [...returns].sort((a, b) => a - b);
  const varIdx = Math.max(0, Math.floor(0.05 * sorted.length));
  const historicalVar95Pct = Math.abs(Math.min(0, sorted[varIdx])) * 100;

  return {
    cumulativeReturnPct: round2((wealth - 1) * 100),
    annualizedReturnPct: round2(annualizedReturn * 100),
    annualizedVolatilityPct: round2(annualizedVol * 100),
    annualizedDownsideDevPct: round2(annualizedDownsideDev * 100),
    maxDrawdownPct: round2(maxDrawdown * 100),
    returnToVolatilityRatio: round2(returnToVolatility),
    sortinoRatio: round2(sortinoRatio),
    calmarRatio: round2(calmarRatio),
    historicalVar95Pct: round2(historicalVar95Pct)
  };
}

export function computeRebalancePlan(currentValues, targetWeights, thresholdPct = 0.05) {
  const keys = Object.keys(targetWeights);
  const weightSum = keys.reduce((s, k) => s + targetWeights[k], 0);
  if (Math.abs(weightSum - 1) > 1e-6) {
    throw new Error(`Target weights must sum to 1.0 (got ${weightSum}).`);
  }

  const totalValue = keys.reduce((s, k) => s + (currentValues[k] || 0), 0);
  if (totalValue <= 0) {
    throw new Error('Total portfolio value must be positive.');
  }

  const actions = [];
  for (const sleeve of keys) {
    const current = currentValues[sleeve] || 0;
    const currentWeight = current / totalValue;
    const targetWeight = targetWeights[sleeve];
    const drift = currentWeight - targetWeight;
    const targetValue = totalValue * targetWeight;

    actions.push({
      sleeve,
      currentWeightPct: round2(currentWeight * 100),
      targetWeightPct: round2(targetWeight * 100),
      driftPct: round2(drift * 100),
      needsRebalance: Math.abs(drift) >= thresholdPct,
      deltaValue: round2(targetValue - current)
    });
  }

  return { totalValue: round2(totalValue), actions };
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
