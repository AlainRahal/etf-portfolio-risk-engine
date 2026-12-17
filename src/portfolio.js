/**
 * Educational quantitative modeling engine for ETF & multi-asset portfolio mechanics.
 * Strictly algorithmic & educational — not financial advice.
 */

/**
 * Simulate periodic contributions with gross return, ETF expense ratio (TER) drag,
 * and inflation-adjusted real purchasing power.
 *
 * @param {{
 *   initialCapital: number,
 *   monthlyContribution: number,
 *   annualGrossReturn: number,
 *   expenseRatio: number,
 *   annualInflation?: number,
 *   years: number
 * }} params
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
 * Calculate cumulative return, annualized volatility, return-to-volatility ratio,
 * and maximum peak-to-trough drawdown from an array of periodic decimal returns
 * (e.g. monthly returns: [0.02, -0.015, 0.03]).
 *
 * @param {number[]} returns
 * @param {number} [periodsPerYear=12]
 */
export function calculateRiskMetrics(returns, periodsPerYear = 12) {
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
  const annualizedReturn = Math.pow(wealth, periodsPerYear / returns.length) - 1;
  const returnToVolatility = annualizedVol > 0 ? annualizedReturn / annualizedVol : 0;

  return {
    cumulativeReturnPct: round2((wealth - 1) * 100),
    annualizedReturnPct: round2(annualizedReturn * 100),
    annualizedVolatilityPct: round2(annualizedVol * 100),
    maxDrawdownPct: round2(maxDrawdown * 100),
    returnToVolatilityRatio: round2(returnToVolatility)
  };
}

/**
 * Compute threshold-based portfolio rebalancing deltas using normalized weights/values.
 * Accepts arbitrary monetary or unitless weights without exposing personal figures.
 *
 * @param {Record<string, number>} currentValues
 * @param {Record<string, number>} targetWeights Sum must equal 1.0
 * @param {number} [thresholdPct=0.05] Minimum drift before triggering trade delta
 */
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
