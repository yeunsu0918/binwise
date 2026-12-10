# Binwise item classifier — training report

- corpus: 11942 template utterances over 87 items (train 9515 / holdout 2427)
- features: 900 chi2-selected character n-grams + word tokens
- model: multinomial logistic regression, 87 classes
- **holdout (template) accuracy: 88.0%**
- **hand-written benchmark accuracy: 92.9%** (117/126; abstain threshold 0.22 → coverage 95%, precision 97% on answered)

## Misses on the benchmark

| input | expected | predicted | p |
|---|---|---|---|
| 회전의자 바퀴 부러졌어 어떻게 버려 | office_chair | sofa | 0.212 |
| 오피스 체어 하나 폐기하려고요 | office_chair | audio | 0.368 |
| how much to dump an old couch | sofa | electric_blanket | 0.212 |
| 테이블 상판 깨졌어 버려야 해 | dining_table | audio | 0.047 |
| 책꽂이 2단짜리 버리려고요 | bookshelf | paper | 0.431 |
| 캐리어 버리기 | luggage | audio | 0.047 |
| 거실 카펫 버리려고요 | carpet | air_conditioner | 0.273 |
| 벽지 뜯어낸 거 버리기 | wallpaper | paper | 0.448 |
| 형광등 버리기 | fluorescent_lamp | audio | 0.047 |

- median confidence on the benchmark: 0.80
