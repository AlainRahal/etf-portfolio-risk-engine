# Architecture — etf-portfolio-risk-engine

## System Overview
Zero-dependency educational quantitative module designed to model deterministic Exchange-Traded Fund (ETF) compounding, fee drag, downside risk, and threshold rebalancing without external telemetry or personal data persistence.

## Core Mathematical Pipelines
1. **Compounding & TER Fee Drag (`simulateCompoundDca`):** Converts annual gross and net (`gross - TER`) growth to monthly geometric rates and deflates ending nominal wealth by compound inflation.
2. **Downside & Tail Risk (`calculateRiskMetrics`):** Computes cumulative return, annualized sample volatility, semi-deviation (`r < r_f`), Sortino ratio, Calmar ratio, peak-to-trough max drawdown, and empirical 95% Historical VaR.
3. **Drift-Band Rebalancing (`computeRebalancePlan`):** Enforces unit-sum weight invariants (`sum(weights) === 1.0`) and isolates asset sleeves breaching symmetric drift thresholds (`|drift| >= thresholdPct`).
