import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRiskMetrics,
  computeRebalancePlan,
  simulateCompoundDca
} from '../src/portfolio.js';

test('simulateCompoundDca quantifies TER expense-ratio drag and real purchasing power', () => {
  const res = simulateCompoundDca({
    initialCapital: 1000,
    monthlyContribution: 100,
    annualGrossReturn: 0.08,
    expenseRatio: 0.002,
    annualInflation: 0.02,
    years: 10
  });

  assert.equal(res.totalContributed, 13000);
  assert.ok(res.grossNominalValue > res.netNominalValue);
  assert.ok(res.feeDragAmount > 0);
  assert.ok(res.realPurchasingPower < res.netNominalValue);
  assert.ok(res.realPurchasingPower > res.totalContributed);
});

test('calculateRiskMetrics computes drawdown, volatility, Sortino, Calmar, and 95% VaR', () => {
  const metrics = calculateRiskMetrics([0.1, -0.2, 0.1, 0.05], 12);
  assert.equal(metrics.maxDrawdownPct, 20);
  assert.ok(metrics.annualizedVolatilityPct > 0);
  assert.ok(metrics.annualizedDownsideDevPct > 0);
  assert.equal(metrics.cumulativeReturnPct, 1.64);
  assert.equal(metrics.historicalVar95Pct, 20);
  assert.ok(Number.isFinite(metrics.sortinoRatio));
  assert.ok(Number.isFinite(metrics.calmarRatio));
});

test('computeRebalancePlan detects drift above threshold and balances deltas to zero', () => {
  const plan = computeRebalancePlan(
    { globalEquityEtf: 700, fixedIncomeEtf: 200, sovereignReserve: 100 },
    { globalEquityEtf: 0.6, fixedIncomeEtf: 0.3, sovereignReserve: 0.1 },
    0.05
  );

  assert.equal(plan.totalValue, 1000);
  const equity = plan.actions.find((a) => a.sleeve === 'globalEquityEtf');
  const bonds = plan.actions.find((a) => a.sleeve === 'fixedIncomeEtf');
  const reserve = plan.actions.find((a) => a.sleeve === 'sovereignReserve');

  assert.equal(equity.needsRebalance, true);
  assert.equal(equity.deltaValue, -100);
  assert.equal(bonds.needsRebalance, true);
  assert.equal(bonds.deltaValue, 100);
  assert.equal(reserve.needsRebalance, false);
  assert.equal(reserve.deltaValue, 0);
});
