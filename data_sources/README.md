# Where the data comes from

Binwise ships three bulky-waste fee tables. Nothing in `public/data/` is invented:
each row is a line of a district ordinance table, transcribed into a TSV so the
build script can check it and the app can cite it.

| District | Ordinance | Effective | Rows | Source |
|---|---|---|---|---|
| 서울 광진구 | 서울특별시 광진구 폐기물관리 조례 [별표 1] | 2025-05-07 | 318 | `raw/gwangjin_bill.pdf` (의안 2280) + [구청 스마트클린](https://www.gwangjin.go.kr/bigclean/bigWeb/expense/selectExpenseList.do) |
| 인천 남동구 | 인천광역시 남동구 폐기물관리에 관한 조례 [별표 1] | 2026-09-21 | 116 | [남동구 청소/환경 안내](https://www.namdong.go.kr/main/area/clean/dumps.jsp) 및 조례 별표 전재 |
| 서울 강남구 | 서울특별시 강남구 폐기물 관리 조례 [별표 1] | 2026-07-10 | 179 | 강남구 조례 별표 전재 |

* `fees_*.tsv` — one row per ordinance line: `category<TAB>item<TAB>spec<TAB>fee`.
* `raw/gwangjin_bill.pdf` — the district council bill that contains 광진구 [별표 1]
  and the free-pickup exclusion list, kept as the primary document.
- 광진구 무상 수거 품목 목록은 같은 별표 1 제2항에서 옮겨 `fees.json` 의 `freePickup` 에 들어갑니다.

## How the tables were checked

광진구는 조례 별표 원문(PDF)과 구청 온라인 수수료 안내, 그리고 2025-05-07 시행
별표 전재본을 서로 대조했습니다. 세 곳의 금액이 일치하는 것을 확인한 뒤 옮겼고,
항목이 합쳐져 있던 부분(예: "김치냉장고, 제빙기")은 항목별로 나눠 적었습니다.
그래서 행 수가 원문 표기(324개)와 조금 다릅니다.

금액은 조례 개정으로 바뀝니다. 앱은 각 구의 시행일과 출처 링크를 항상 함께
보여주고, 표에 없는 품목은 "가장 비슷한 행"으로 계산한 뒤 화면에 그 사실을
표시합니다. 결제 전에 구청 안내로 확인하는 것이 원칙입니다.

## Adding a district

1. 구청 누리집이나 조례 별표에서 품목·규격·금액을 `fees_<id>.tsv` 로 옮깁니다.
2. `tools/build_data.py` 의 `DISTRICTS` 에 항목을 추가합니다 (조례명, 시행일, 출처 URL, 전화번호).
3. `python3 tools/build_data.py && python3 tests/run_tests.py`

코드는 그대로 두고 데이터 파일 하나만 늘어납니다.
