# Binwise item classifier — training report

- corpus: 11942 template utterances over 87 items (train 9515 / holdout 2427)
- features: 1000 chi2-selected character n-grams + word tokens
- model: multinomial logistic regression, 87 classes
- **holdout (template) accuracy: 99.5%**
- **hand-written benchmark accuracy: 99.2%** (125/126; abstain threshold 0.20 → coverage 98%, precision 99% on answered)

## Misses on the benchmark

| input | expected | predicted | p |
|---|---|---|---|
| 티비 다이 처분 | tv_stand | tv | 0.225 |

- median confidence on the benchmark: 0.92
