# Binwise item classifier — training report

- corpus: 11942 template utterances over 87 items (train 9515 / holdout 2427)
- features: 1000 chi2-selected character n-grams + word tokens
- model: multinomial logistic regression, 87 classes
- **holdout (template) accuracy: 98.4%**
- **hand-written benchmark accuracy: 97.6%** (123/126; abstain threshold 0.20 → coverage 98%, precision 99% on answered)

## Misses on the benchmark

| input | expected | predicted | p |
|---|---|---|---|
| how much to dump an old couch | sofa | paper | 0.473 |
| 브라운관 티비 버리려는데 | tv | hair_dryer | 0.096 |
| 42인치 티브이 버리는 데 얼마 | tv | sofa | 0.144 |

- median confidence on the benchmark: 0.82
