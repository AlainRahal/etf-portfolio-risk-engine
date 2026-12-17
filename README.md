# etf-portfolio-risk-engine

Zero-dependency educational quantitative library engineered by **[Alain Rahal](https://alainrahal.github.io/)** ([GitHub](https://github.com/AlainRahal) · [LinkedIn](https://www.linkedin.com/in/alain-rahal-it/)) to explain Exchange-Traded Fund (ETF) and multi-asset portfolio mechanics:

- **Compound DCA & TER Fee Drag (`simulateCompoundDca`):** Models gross vs. net return and inflation-adjusted real purchasing power.
- **Institutional Risk Analytics (`calculateRiskMetrics`):** Computes cumulative return, annualized volatility, downside semi-deviation, **Sortino ratio**, **Calmar ratio**, peak-to-trough max drawdown, and **95% Historical Value at Risk (VaR)**.
- **Threshold Rebalancing (`computeRebalancePlan`):** Computes drift-triggered rebalancing deltas across arbitrary normalized asset sleeves.

> *Strictly algorithmic & educational modeling — never financial or investment advice.*

## Documentation
- [Architecture & Formulas](ARCHITECTURE.md)
- [Security Policy](SECURITY.md)

## Usage
```bash
npm test
```

## License
MIT
