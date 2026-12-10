"""Parse the official Gwangjin-gu waste ordinance [별표 1] PDF into rows.

Source PDF: https://council.gwangjin.go.kr/kr/bill/download?uid=631
  "서울특별시 광진구 폐기물관리 조례 일부 개정 계획" (의안 2280, 2024-11-05 제출)
  pages 11-20 hold [별표 1] 대형생활폐기물 수집·운반수수료 품목별 부과기준.

Layout: four visual columns (유형별 | 품목별 | 규격 | 부과금액). The 품목 name is
vertically centred in its block of 규격 rows, so a page is read row by row and
each item-only row is propagated to the surrounding spec rows.

Output: data_sources/gwangjin_rows.tsv  (category, item, spec, fee)
"""
import re
import unicodedata

import pymupdf

PDF = "raw/gwangjin_bill.pdf"
OUT = "gwangjin_rows.tsv"

# x ranges (points) of the four columns on the table pages
COL_ITEM = (140, 232)
COL_SPEC = (232, 330)
COL_FEE = (330, 470)

TYPES = {"가전제품류", "가구류", "생활용품류", "유아·어린이용품", "운동기구 및 용품", "기타"}


def col_of(x0, x1):
    mid = (x0 + x1) / 2
    if mid < COL_ITEM[1]:
        return "item"
    if mid < COL_SPEC[1]:
        return "spec"
    return "fee"


def rows_of_page(page):
    words = [w for w in page.get_text("words")]
    # drop running header/footer, vertical category letters
    words = [w for w in words if len(w[4]) > 1 or re.search(r"[0-9,]", w[4])]
    words = [w for w in words if w[1] > 200 or "유형별" in w[4]]
    words.sort(key=lambda w: (w[1], w[0]))
    lines, cur, cy = [], [], None
    for w in words:
        if cy is None or abs(w[1] - cy) <= 4:
            cur.append(w)
            cy = w[1] if cy is None else cy
        else:
            lines.append(cur)
            cur, cy = [w], w[1]
    if cur:
        lines.append(cur)

    out = []
    for ln in lines:
        item, spec, fee = [], [], []
        for w in sorted(ln, key=lambda w: w[0]):
            txt = w[4]
            if txt in ("유형별", "품목별", "규격", "부과금액", "(단위:원)", "(단위", "원)"):
                continue
            c = col_of(w[0], w[2])
            if c == "item":
                item.append(txt)
            elif c == "spec":
                spec.append(txt)
            else:
                if re.fullmatch(r"[\d,]+", txt):
                    fee.append(txt)
                else:
                    spec.append(txt)
        joined_item = " ".join(item).strip()
        joined_spec = " ".join(spec).strip()
        joined_fee = " ".join(fee).strip()
        if not (joined_item or joined_spec or joined_fee):
            continue
        out.append((joined_item, joined_spec, joined_fee))
    return out


def main():
    doc = pymupdf.open(PDF)
    result = []
    for pno in range(10, 20):
        page = doc[pno]
        cat = None
        # category band written vertically on the left: gather from page text
        txt = page.get_text()
        blocks = rows_of_page(page)
        pending = []
        for item, spec, fee in blocks:
            if item and item.replace(" ", "") in TYPES:
                cat = item.replace(" ", "")
                continue
            if item and not spec and not fee:
                # item-only row: assign to the pending block and following rows
                for i in range(len(pending)):
                    pending[i] = (item,) + pending[i][1:]
                # remember to apply to following spec rows too
                result.extend([(cat, item, s, f) for _, s, f in pending])
                pending = []
                result.append(("__OPEN__", item, "", ""))
                continue
            if item and (spec or fee):
                result.append((cat, item, spec, fee))
                continue
            if spec or fee:
                pending.append((None, spec, fee))

        # flush trailing spec rows that had no item line (shouldn't happen)
        for _, s, f in pending:
            result.append(("__ORPHAN__", "", s, f))

    # reconcile __OPEN__ markers: they belong to the rows after them until next item row
    final, open_item = [], None
    for cat, item, spec, fee in result:
        if item == "__OPEN__":
            open_item = spec
            continue
        if item:
            open_item = item
            final.append((cat, item, spec, fee))
            continue
        final.append((cat, open_item or "", spec, fee))

    with open(OUT, "w", encoding="utf-8") as f:
        f.write("category\titem\tspec\tfee\n")
        for cat, item, spec, fee in final:
            fee_n = fee.replace(",", "").strip()
            f.write(f"{cat or ''}\t{item}\t{spec}\t{fee_n}\n")
    print("rows:", len(final))
    print(open(OUT, encoding="utf-8").read()[:1200])


if __name__ == "__main__":
    main()
