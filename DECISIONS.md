# Architecture Decisions & Known Limitations

## 1. Historical VaR & Deterministic Risk Metrics
- **Decision:** Uses zero-dependency historical percentile calculation for 95% Value at Risk (`VaR`), Sortino, Calmar, and exact peak-to-trough max drawdown.
- **Known Limitation:** Historical simulation assumes past return distributions inform downside risk and does not model fat-tail regime shifts or live broker execution slippage. Educational software only.
