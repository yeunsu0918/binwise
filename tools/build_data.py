"""Build Binwise data files from the transcribed ordinance tables.

Inputs
  data_sources/fees_gwangjin.tsv   서울 광진구 [별표1]   (2024-11 개정안 / 2025-05-07 시행 별표와 대조)
  data_sources/fees_namdong.tsv    인천 남동구 [별표1]   (2026-09-21 시행)
  data_sources/fees_gangnam.tsv    서울 강남구 [별표1]   (2026-07-10 시행)

Outputs
  public/data/fees.json      district metadata + every fee row
  public/data/catalog.json   item ontology the classifier and rule engine share

Run:  python3 tools/build_data.py
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data_sources")
OUT = os.path.join(ROOT, "public", "data")

DISTRICTS = [
    {
        "id": "gwangjin",
        "ko": "서울 광진구",
        "en": "Gwangjin-gu, Seoul",
        "short": {"ko": "광진구", "en": "Gwangjin"},
        "file": "fees_gwangjin.tsv",
        "ordinance": {
            "ko": "서울특별시 광진구 폐기물관리 조례 [별표 1]",
            "en": "Seoul Gwangjin-gu Waste Management Ordinance, Table 1",
        },
        "effective": "2025-05-07",
        "source_url": "https://www.gwangjin.go.kr/bigclean/bigWeb/expense/selectExpenseList.do",
        "source_note": {
            "ko": "조례 별표 원문(의안 2280)과 구청 스마트클린 수수료 안내를 대조해 옮겼습니다. 금액은 조례 개정으로 바뀔 수 있습니다.",
            "en": "Transcribed from the ordinance table (bill 2280) and cross-checked with the district's SmartClean fee page. Amounts change with ordinance amendments.",
        },
        "apply_url": "https://www.smartclean-gwangjin.kr",
        "phone": "02-450-1375",
        "bag20l": 490,
        "disposal": {
            "ko": "인터넷(스마트클린 광진)이나 동주민센터에서 신고하고, 신고필증을 붙여 안내받은 날짜에 문전 배출합니다.",
            "en": "Report it online (SmartClean Gwangjin) or at the dong office, attach the sticker, and put it out on the assigned date.",
        },
        "refund": {"ko": "결제일로부터 30일 안에 환불", "en": "Refundable within 30 days of payment"},
        "freePickup": [
            "공기청정기", "난로", "오디오", "컴퓨터(키보드 포함)", "전기밥솥", "프린터·복합기", "가습기",
            "복사기", "전기다리미", "팩시밀리", "선풍기", "이동전화단말기·휴대폰", "청소기", "휴대폰 충전기",
            "전자레인지", "노트북", "가스레인지(1m 미만)", "모뎀", "가스·전기 오븐(1m 미만)", "DVD·비디오",
            "커피포트", "스캐너", "게임기·오락기", "헤어드라이기", "녹즙기", "카세트 라디오", "믹서·주서",
            "연수기", "오디오 본체(1m 미만)", "전기비데", "스피커(1m 미만)", "전기히터(1m 미만)",
            "에어컨 실외기(1m 미만)", "인덕션", "정수기(1m 미만)", "하이라이트", "토스터기",
            "에어프라이어(1m 미만)", "음식물처리기", "커피머신", "환풍기", "탈수기", "유축기",
            "식기세척기·건조기(1m 미만)", "키보드", "우산(어린이용)", "제습기",
        ],
        "freePickupNote": {
            "ko": "광진구는 이 품목들을 수수료 없이 가져갑니다(조례 별표1 제2항 무상 수거 품목).",
            "en": "Gwangjin-gu collects these items free of charge (ordinance Table 1, section 2).",
        },

    },
    {
        "id": "namdong",
        "ko": "인천 남동구",
        "en": "Namdong-gu, Incheon",
        "short": {"ko": "남동구", "en": "Namdong"},
        "file": "fees_namdong.tsv",
        "ordinance": {
            "ko": "인천광역시 남동구 폐기물관리에 관한 조례 [별표 1]",
            "en": "Incheon Namdong-gu Waste Management Ordinance, Table 1",
        },
        "effective": "2026-09-21",
        "source_url": "https://www.namdong.go.kr/main/area/clean/dumps.jsp",
        "source_note": {
            "ko": "남동구 조례 별표(2026-09-21 시행)를 옮겼습니다. 금액은 조례 개정으로 바뀔 수 있습니다.",
            "en": "Transcribed from the Namdong-gu ordinance table effective 2026-09-21. Amounts change with ordinance amendments.",
        },
        "apply_url": "https://www.namdong.go.kr/main/area/clean/dumps.jsp",
        "phone": "032-453-2214",
        "bag20l": None,
        "disposal": {
            "ko": "지역별 지정요일 전날 17시부터 자정까지 문전(외부출입구)에 내놓습니다. 품목과 수수료가 다르면 수거되지 않습니다.",
            "en": "Put it out at the doorstep between 5 p.m. and midnight the day before your area's pickup day. A mismatched item/fee is not collected.",
        },
        "refund": None,
        "freePickup": [],
    },
    {
        "id": "gangnam",
        "ko": "서울 강남구",
        "en": "Gangnam-gu, Seoul",
        "short": {"ko": "강남구", "en": "Gangnam"},
        "file": "fees_gangnam.tsv",
        "ordinance": {
            "ko": "서울특별시 강남구 폐기물 관리 조례 [별표 1]",
            "en": "Seoul Gangnam-gu Waste Management Ordinance, Table 1",
        },
        "effective": "2026-07-10",
        "source_url": "https://www.gangnam.go.kr",
        "source_note": {
            "ko": "강남구 조례 별표(2026-07-10 시행)를 옮겼습니다. 금액은 조례 개정으로 바뀔 수 있습니다.",
            "en": "Transcribed from the Gangnam-gu ordinance table effective 2026-07-10. Amounts change with ordinance amendments.",
        },
        "apply_url": "https://www.gangnam.go.kr",
        "phone": None,
        "bag20l": None,
        "disposal": {
            "ko": "구청 대형폐기물 신고 절차에 따라 신고·수수료 납부 후 지정일에 배출합니다.",
            "en": "Report it to the district office, pay the fee, and put it out on the assigned day.",
        },
        "refund": None,
        "freePickup": [],
    },
]


def load_rows(fname):
    rows = []
    path = os.path.join(SRC, fname)
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.rstrip("\n")
            if not line.strip() or line.startswith("#"):
                continue
            parts = line.split("\t")
            if len(parts) != 4:
                raise SystemExit(f"bad row in {fname}: {line!r}")
            cat, item, spec, fee = parts
            fee = int(fee.replace(",", ""))
            rows.append(
                {
                    "c": cat.strip(),
                    "i": item.strip(),
                    "s": spec.strip(),
                    "f": fee,
                }
            )
    return rows


# ---------------------------------------------------------------- item catalog
# t = (id, ko names, en names, category, material, kg, fee item names,
#      spec hints by size, resale (min,max) or None, flags)
# flags: r=curbside recyclable stream, h=hazardous stream, e=retailer take-back (EPR),
#        a=free appliance pickup (1599-0903), d=donation possible, b=bulky (needs bulk fee)
ITEMS = [
    # ---- furniture
    ("office_chair", ["사무용 의자", "회전 의자", "바퀴 의자", "메쉬 의자", "오피스 체어", "책상 의자"],
     ["office chair", "swivel chair", "desk chair", "mesh chair"], "furniture", "mixed", 13,
     ["의자"], {"small": ["좌식", "1인용"], "medium": ["바퀴소형", "바퀴달린의자(일반)", "1인용"], "large": ["바퀴대형", "바퀴달린의자(대형)"]},
     (5000, 35000), "bd"),
    ("chair", ["의자", "식탁 의자", "플라스틱 의자", "원목 의자"], ["chair", "dining chair", "plastic chair"],
     "furniture", "mixed", 6, ["의자"], {"small": ["좌식", "1인용"], "medium": ["1인용"], "large": ["장의자"]}, (3000, 20000), "bd"),
    ("sofa", ["소파", "쇼파", "1인용 소파", "3인용 소파", "안락의자", "카우치"], ["sofa", "couch", "armchair"],
     "furniture", "mixed", 45, ["소파", "쇼파"], {"small": ["1인용"], "medium": ["2인용"], "large": ["3인용"]}, (30000, 250000), "bd"),
    ("mattress", ["매트리스", "침대 매트리스", "라텍스 매트리스", "토퍼"],
     ["mattress", "bed mattress", "latex mattress", "topper"], "furniture", "mixed", 25, ["침대", "매트리스"],
     {"small": ["1인용 매트리스", "1인용(매트리스)"], "medium": ["2인용 매트리스", "2인용(매트리스)"], "large": ["2인용 매트리스", "2인용(매트리스)"]},
     (20000, 120000), "b"),
    ("bed_frame", ["침대 틀", "침대 프레임", "싱글 침대", "2층 침대", "침대"],
     ["bed frame", "bed", "bunk bed"], "furniture", "wood", 35, ["침대"],
     {"small": ["1인용 침대틀", "1인용(틀)", "1인용 침대 틀"], "medium": ["2인용 침대틀", "2인용(틀)", "2인용 침대 틀"], "large": ["어른 2층 침대", "어린이 2층 침대"]},
     (20000, 150000), "bd"),
    ("wardrobe", ["장롱", "옷장", "붙박이장", "비키니 옷장"], ["wardrobe", "closet", "armoire"],
     "furniture", "wood", 60, ["장롱", "비키니 옷장"], {"small": ["90cm 미만", "100cm 미만"], "medium": ["90cm 이상", "100cm 이상"], "large": ["120cm 이상"]},
     (20000, 200000), "bd"),
    ("desk", ["책상", "컴퓨터 책상", "사무용 책상", "학생 책상"], ["desk", "computer desk", "writing desk"],
     "furniture", "wood", 25, ["책상"], {"small": ["서랍없음", "편수", "컴퓨터용"], "medium": ["편수", "양수책상"], "large": ["양수"]}, (10000, 80000), "bd"),
    ("dining_table", ["식탁", "밥상", "테이블", "4인 식탁", "원목 식탁"], ["dining table", "table", "kitchen table"],
     "furniture", "wood", 30, ["식탁", "밥상"], {"small": ["3인 이하", "3인용 이하", "4인용 미만"], "medium": ["4인 이상", "4인용 이상"], "large": ["6인"]}, (20000, 200000), "bd"),
    ("bookshelf", ["책장", "책꽂이", "선반", "수납장"], ["bookshelf", "bookcase", "shelf"],
     "furniture", "wood", 22, ["책장", "책꽂이"], {"small": ["2단 이하", "4단 이하"], "medium": ["4단 이하", "100cm 미만"], "large": ["180cm 이상", "100cm 이상"]}, (5000, 60000), "bd"),
    ("drawer", ["서랍장", "수납 서랍장", "3단 서랍장"], ["drawer chest", "dresser", "drawers"],
     "furniture", "wood", 20, ["서랍장"], {"small": ["4단 이하", "5단 미만"], "medium": ["5단 이상"], "large": ["5단 이상"]}, (5000, 70000), "bd"),
    ("shoe_rack", ["신발장", "신발 정리대"], ["shoe rack", "shoe cabinet"], "furniture", "wood", 15,
     ["신발장"], {"small": ["1.5m 미만", "1m 미만"], "medium": ["1.5m 이상", "1m 이상"], "large": ["1.5m 이상", "1m 이상"]}, (5000, 50000), "bd"),
    ("tv_stand", ["TV 장", "TV 거실장", "거실장", "TV 다이"], ["TV stand", "media console"], "furniture", "wood", 20,
     ["TV 받침", "TV 다이", "거실장", "오디오"], {"small": ["110cm 미만", "120cm 미만"], "medium": ["120cm 이상"], "large": ["180cm 이상"]}, (5000, 60000), "bd"),
    ("mirror", ["거울", "전신 거울", "화장대 거울"], ["mirror", "full-length mirror"], "other", "glass", 8,
     ["거울", "유리"], {"small": ["50cm 미만"], "medium": ["50cm 이상"], "large": ["1m 이상"]}, (5000, 40000), "b"),
    ("bathtub", ["욕조", "반신욕조"], ["bathtub"], "other", "ceramic", 60, ["욕조"], {"small": ["유아용"], "medium": ["일반용"], "large": ["일반용"]}, None, "b"),
    ("toilet", ["변기", "양변기", "좌변기"], ["toilet", "bidet toilet"], "other", "ceramic", 30, ["변기"], {"small": ["좌변기"], "medium": ["양변기"], "large": ["양변기"]}, None, "b"),
    ("sink", ["싱크대", "개수대", "세면대"], ["kitchen sink", "sink", "washbasin"], "other", "ceramic", 30,
     ["싱크대", "세면대"], {"small": ["1m미만", "1m 미만"], "medium": ["1m이상", "1m 이상"], "large": ["1.5m이상"]}, None, "b"),
    # ---- appliances (mostly free pickup / EPR)
    ("refrigerator", ["냉장고", "양문형 냉장고", "김치냉장고 냉장고"], ["refrigerator", "fridge"], "appliance", "appliance", 70,
     ["냉장고"], {"small": ["300L 미만", "300ℓ 미만"], "medium": ["500L", "300L 이상", "300ℓ 이상"], "large": ["500L 이상", "700ℓ"]}, (30000, 300000), "ae"),
    ("kimchi_fridge", ["김치냉장고", "김치 냉장고", "스탠드 김치냉장고"], ["kimchi refrigerator"], "appliance", "appliance", 60,
     ["김치냉장고"], {"small": ["300L 미만", "130ℓ 미만"], "medium": ["300L 이상", "130ℓ 이상"], "large": ["300L 이상"]}, (30000, 200000), "ae"),
    ("washing_machine", ["세탁기", "드럼 세탁기", "통돌이 세탁기"], ["washing machine", "washer"], "appliance", "appliance", 60,
     ["세탁기"], {"small": ["8kg 미만", "10kg 미만"], "medium": ["10kg 이상", "8kg 이상"], "large": ["10kg 이상"]}, (30000, 250000), "ae"),
    ("dryer", ["건조기", "의류 건조기"], ["clothes dryer", "dryer"], "appliance", "appliance", 45,
     ["의류 건조기", "건조기", "탈수기"], {"small": ["10kg 미만"], "medium": ["10kg 이상"], "large": ["10kg 이상"]}, (40000, 200000), "ae"),
    ("air_conditioner", ["에어컨", "벽걸이 에어컨", "스탠드 에어컨", "실외기"], ["air conditioner", "AC", "outdoor unit"],
     "appliance", "appliance", 40, ["에어컨", "에어컨 실외기"], {"small": ["66m² 미만", "66㎡ 미만"], "medium": ["66m² 이상", "66㎡ 이상"], "large": ["264m²", "264㎡"]}, (30000, 300000), "ae"),
    ("tv", ["TV", "티비", "텔레비전", "브라운관 TV", "LCD TV", "티브이"], ["TV", "television", "telly"], "appliance", "appliance", 25,
     ["TV", "텔레비전", "텔레비젼"], {"small": ["25인치 미만"], "medium": ["25인치 이상"], "large": ["42인치 이상"]}, (20000, 250000), "ae"),
    ("monitor", ["모니터", "PC 모니터", "컴퓨터 모니터"], ["monitor", "PC monitor"], "appliance", "appliance", 6,
     ["PC 모니터", "모니터"], {"small": ["모든규격", "모든 규격"], "medium": ["모든규격", "모든 규격"], "large": ["모든규격", "모든 규격"]}, (10000, 100000), "ae"),
    ("computer", ["컴퓨터 본체", "데스크톱", "PC 본체"], ["desktop PC", "computer tower", "PC"], "appliance", "appliance", 8,
     ["컴퓨터"], {"small": ["본체", "키보드"], "medium": ["본체"], "large": ["본체"]}, (20000, 200000), "ae"),
    ("laptop", ["노트북", "랩탑"], ["laptop", "notebook computer"], "appliance", "appliance", 2, [],
     {"small": [], "medium": [], "large": []}, (30000, 300000), "ae"),
    ("microwave", ["전자레인지", "전자 오븐"], ["microwave", "microwave oven"], "appliance", "appliance", 12,
     ["전자레인지"], {"small": ["모든 규격"], "medium": ["모든 규격"], "large": ["모든 규격"]}, (10000, 60000), "ae"),
    ("rice_cooker", ["전기밥솥", "밥솥", "압력밥솥", "전기밥통"], ["rice cooker"], "appliance", "appliance", 5,
     ["전기밥통", "전기밥솥"], {"small": ["모든 규격"], "medium": ["모든 규격"], "large": ["모든 규격"]}, (10000, 60000), "ae"),
    ("vacuum", ["청소기", "진공청소기", "무선 청소기", "로봇청소기"], ["vacuum cleaner", "vacuum"], "appliance", "appliance", 5,
     ["청소기"], {"small": ["모든 규격", "가정용"], "medium": ["모든 규격", "가정용"], "large": ["업소용"]}, (20000, 150000), "ae"),
    ("fan", ["선풍기", "서큘레이터"], ["fan", "circulator"], "appliance", "appliance", 4, ["선풍기"],
     {"small": ["모든 규격"], "medium": ["모든 규격"], "large": ["업소용"]}, (10000, 50000), "ae"),
    ("air_purifier", ["공기청정기"], ["air purifier"], "appliance", "appliance", 10, ["공기청정기"],
     {"small": ["1m 미만"], "medium": ["1m 이상"], "large": ["영업용"]}, (30000, 200000), "ae"),
    ("dehumidifier", ["제습기"], ["dehumidifier"], "appliance", "appliance", 12, ["제습기"],
     {"small": ["1m 미만"], "medium": ["1m 이상"], "large": ["1m 이상"]}, (20000, 120000), "ae"),
    ("water_purifier", ["정수기", "냉온수기"], ["water purifier"], "appliance", "appliance", 12, ["정수기"],
     {"small": ["1m 미만"], "medium": ["1m 이상"], "large": ["1m 이상"]}, (20000, 150000), "ae"),
    ("printer", ["프린터", "복합기", "복사기"], ["printer", "copier", "multifunction printer"], "appliance", "appliance", 12,
     ["복사기", "프린터", "복합기"], {"small": ["가정용"], "medium": ["1m 이상"], "large": ["1m 이상"]}, (10000, 100000), "ae"),
    ("audio", ["오디오", "스피커", "앰프"], ["audio system", "speaker", "amplifier"], "appliance", "appliance", 8,
     ["오디오", "스피커"], {"small": ["1m 미만"], "medium": ["본체 1m 이상"], "large": ["1m 이상"]}, (10000, 150000), "ae"),
    ("sewing_machine", ["재봉틀", "미싱"], ["sewing machine"], "appliance", "mixed", 10, ["재봉틀"],
     {"small": ["소"], "medium": ["모든 규격", "(재봉틀대)"], "large": ["대"]}, (20000, 150000), "b"),
    ("boiler", ["보일러", "가스보일러"], ["boiler", "gas boiler"], "appliance", "appliance", 25, ["보일러"],
     {"small": ["미만"], "medium": ["이상"], "large": ["이상"]}, (50000, 300000), "b"),
    ("air_fryer", ["에어프라이어"], ["air fryer"], "appliance", "appliance", 5, [],
     {"small": [], "medium": [], "large": []}, (15000, 80000), "ae"),
    ("coffee_machine", ["커피머신", "커피 머신", "에스프레소 머신"], ["coffee machine", "espresso machine"],
     "appliance", "appliance", 6, [], {"small": [], "medium": [], "large": []}, (20000, 200000), "ae"),
    ("blender", ["믹서기", "블렌더"], ["blender", "mixer"], "appliance", "appliance", 3, ["믹서기"],
     {"small": ["모든 규격"], "medium": ["모든 규격"], "large": ["모든 규격"]}, (10000, 50000), "ae"),
    ("toaster", ["토스터", "토스터기"], ["toaster"], "appliance", "appliance", 2, ["토스터기"],
     {"small": ["모든 규격"], "medium": ["모든 규격"], "large": ["모든 규격"]}, (8000, 40000), "ae"),
    ("kettle", ["전기포트", "커피포트", "전기 주전자"], ["electric kettle", "coffee pot"], "appliance", "appliance", 2, [],
     {"small": [], "medium": [], "large": []}, (8000, 40000), "ae"),
    ("iron", ["다리미", "스팀 다리미"], ["iron", "steam iron"], "appliance", "appliance", 2, ["다리미"],
     {"small": ["모든 규격"], "medium": ["모든 규격"], "large": ["모든 규격"]}, (8000, 50000), "ae"),
    ("hair_dryer", ["헤어드라이기", "드라이어", "헤어 드라이어"], ["hair dryer"], "appliance", "appliance", 1, [],
     {"small": [], "medium": [], "large": []}, (10000, 60000), "ae"),
    ("humidifier", ["가습기"], ["humidifier"], "appliance", "appliance", 4, ["가습기"],
     {"small": ["모든 규격"], "medium": ["높이 1m 이상"], "large": ["높이 1m 이상"]}, (10000, 80000), "ae"),
    ("electric_blanket", ["전기장판", "전기요", "전기담요"], ["electric blanket", "heating pad"], "appliance", "textile", 3,
     ["전기장판", "전기담요"], {"small": ["1인용"], "medium": ["2인용"], "large": ["2인용"]}, (10000, 70000), "b"),
    ("heating_mat", ["온수매트", "옥매트", "자석매트"], ["water heating mat", "jade mat"], "appliance", "textile", 12,
     ["옥매트", "옥·자석·온수매트", "옥/자석/온수매트", "옥돌"], {"small": ["1인용"], "medium": ["2인용"], "large": ["3인용"]}, (30000, 200000), "b"),
    ("fan_heater", ["팬히터", "전기히터", "라디에이터", "히터"], ["fan heater", "electric heater", "radiator"], "appliance", "appliance", 8,
     ["히터", "전기히터", "팬히터", "라지에타"], {"small": ["벽걸이형"], "medium": ["높이 1m 이상", "업소용"], "large": ["높이 1m 이상"]}, (10000, 90000), "ae"),
    ("standing_lamp", ["스탠드", "조명", "장스탠드"], ["floor lamp", "standing lamp", "lamp"], "other", "mixed", 4,
     ["스탠드", "조명기구"], {"small": ["1m 미만"], "medium": ["1m 이상"], "large": ["1m 이상"]}, (5000, 40000), "b"),
    ("bicycle", ["자전거", "아동 자전거", "로드 자전거"], ["bicycle", "bike"], "sport", "metal", 12, ["자전거"],
     {"small": ["어린이용", "아동용"], "medium": ["어른용", "성인용"], "large": ["성인용"]}, (20000, 200000), "rd"),
    ("stroller", ["유모차"], ["stroller", "baby carriage"], "baby", "mixed", 10, ["유모차"],
     {"small": ["1인용"], "medium": ["2인용"], "large": ["2인용"]}, (20000, 200000), "rd"),
    ("piano", ["피아노", "그랜드 피아노", "디지털 피아노", "오르간"], ["piano", "grand piano", "digital piano", "organ"],
     "other", "wood", 120, ["피아노", "오르간"], {"small": ["디지털", "전자식"], "medium": ["일반"], "large": ["그랜드"]}, (100000, 1500000), "b"),
    ("treadmill", ["런닝머신", "러닝머신", "트레드밀"], ["treadmill", "running machine"], "sport", "mixed", 70,
     ["런닝머신", "러닝머신"], {"small": ["모든 규격"], "medium": ["모든 규격"], "large": ["모든 규격"]}, (50000, 400000), "b"),
    ("dumbbell", ["아령", "덤벨", "역기"], ["dumbbell", "barbell", "weights"], "sport", "metal", 10, ["아령"],
     {"small": ["5kg 미만"], "medium": ["5kg 이상"], "large": ["5kg 이상"]}, (10000, 80000), "r"),
    ("luggage", ["캐리어", "여행 가방", "여행가방", "골프백"], ["suitcase", "carry-on", "golf bag"], "other", "plastic", 4,
     ["가방류", "캐리어"], {"small": ["50cm 미만"], "medium": ["50cm 이상"], "large": ["골프"]}, (10000, 100000), "d"),
    ("umbrella", ["우산", "장우산"], ["umbrella"], "other", "metal", 1, ["우산"],
     {"small": ["어린이"], "medium": ["일반"], "large": ["일반"]}, None, "r"),
    ("carpet", ["카펫", "러그", "카페트"], ["carpet", "rug"], "other", "textile", 10, ["카펫", "카페트"],
     {"small": ["3.3"], "medium": ["3.3"], "large": ["2.5m 이상"]}, (10000, 150000), "b"),
    ("wallpaper", ["벽지", "장판", "마루", "바닥재"], ["wallpaper", "flooring", "vinyl floor"], "other", "mixed", 15,
     ["벽지", "장판"], {"small": ["1평당", "3.3"], "medium": ["1평당", "3.3"], "large": ["5m 이상"]}, None, "b"),
    ("plant_pot", ["화분", "화초 화분", "큰 화분"], ["plant pot", "flower pot"], "other", "ceramic", 8, ["화분", "항아리"],
     {"small": ["50cm 미만", "40cm 미만"], "medium": ["50cm 이상", "40cm~70cm"], "large": ["70cm"]}, (5000, 50000), "b"),
    ("pillow", ["베개", "쿠션", "방석"], ["pillow", "cushion"], "textile", "textile", 2, ["베개", "쿠션", "방석"],
     {"small": ["50cm 미만"], "medium": ["50cm 이상"], "large": ["50cm 이상"]}, None, "r"),
    ("blanket", ["이불", "담요", "겨울 이불"], ["blanket", "duvet", "comforter"], "textile", "textile", 4, ["이불"],
     {"small": ["여름용"], "medium": ["겨울용"], "large": ["겨울용"]}, None, "rd"),
    ("curtain", ["커튼", "블라인드", "커튼봉"], ["curtain", "blind", "curtain rod"], "textile", "textile", 3,
     ["커튼", "블라인드", "커튼봉"], {"small": ["2m 미만"], "medium": ["2m 이상"], "large": ["1m² 당", "1㎡당"]}, None, "b"),
    ("tent", ["텐트", "캠핑 텐트"], ["tent", "camping tent"], "sport", "textile", 8, ["텐트"],
     {"small": ["4인용 미만"], "medium": ["4인용 이상"], "large": ["4인용 이상"]}, (20000, 200000), "d"),
    ("christmas_tree", ["크리스마스 트리", "트리"], ["christmas tree"], "other", "plastic", 4, ["크리스마스 트리"],
     {"small": ["1m 미만"], "medium": ["1m 이상"], "large": ["1m 이상"]}, (10000, 80000), "d"),
    ("water_tank", ["물탱크"], ["water tank"], "other", "plastic", 40, ["물탱크"],
     {"small": ["0.5톤 미만"], "medium": ["0.5톤 이상"], "large": ["1톤"]}, None, "b"),
    ("mannequin", ["마네킹"], ["mannequin"], "other", "plastic", 8, ["마네킹"],
     {"small": ["1m 미만"], "medium": ["1m 이상"], "large": ["1m 이상"]}, (20000, 150000), "d"),
    ("misc_wood", ["나무 판자", "목재", "각목", "합판"], ["wood plank", "lumber", "plywood"], "other", "wood", 10,
     ["기타목재", "목재"], {"small": ["5kg"], "medium": ["5kg"], "large": ["5kg"]}, None, "b"),
    ("misc_plastic", ["플라스틱 통", "대형 플라스틱", "플라스틱 박스"], ["plastic tub", "large plastic"], "other", "plastic", 6,
     ["폐플라스틱", "프라스틱"], {"small": ["5kg"], "medium": ["5kg"], "large": ["5kg"]}, None, "r"),
    ("tire", ["타이어", "폐타이어"], ["tire", "tyre"], "other", "rubber", 9, ["타이어"],
     {"small": ["600mm 미만"], "medium": ["600mm 이상"], "large": ["1,100mm"]}, None, "b"),
    ("glass_pane", ["유리", "판유리", "깨진 유리"], ["glass pane", "broken glass", "window glass"], "other", "glass", 5,
     ["유리"], {"small": ["0.5m²"], "medium": ["1㎡당", "식탁"], "large": ["1㎡당"]}, None, "h"),
    # ---- hazardous / special streams
    ("fluorescent_lamp", ["형광등", "전구", "백열전구", "LED 전구", "조명"], ["fluorescent lamp", "light bulb", "LED bulb"],
     "hazard", "glass", 0.2, ["조명기구"], {"small": ["1m 미만"], "medium": ["1m 이상"], "large": ["1m 이상"]}, None, "h"),
    ("battery", ["건전지", "폐건전지", "배터리", "보조배터리", "AA 건전지"], ["battery", "used batteries", "power bank"],
     "hazard", "metal", 0.3, [], {"small": [], "medium": [], "large": []}, None, "h"),
    ("medicine", ["폐의약품", "약", "유통기한 지난 약", "영양제", "알약"], ["expired medicine", "pills", "pharmaceutical waste"],
     "hazard", "mixed", 0.3, [], {"small": [], "medium": [], "large": []}, None, "h"),
    ("paint", ["페인트", "페인트 통", "락카", "스프레이"], ["paint", "paint can", "spray paint"], "hazard", "mixed", 4,
     ["페인트 통"], {"small": ["5kg 미만", "빈 통"], "medium": ["5kg 이상"], "large": ["5kg 이상"]}, None, "hb"),
    ("cooking_oil", ["폐식용유", "식용유", "기름"], ["used cooking oil", "frying oil"], "hazard", "liquid", 1, [],
     {"small": [], "medium": [], "large": []}, None, "h"),
    ("aerosol", ["부탄가스", "에어로졸", "살충제"], ["butane gas", "aerosol", "insecticide can"], "hazard", "metal", 0.4, [],
     {"small": [], "medium": [], "large": []}, None, "h"),
    # ---- curbside recyclables
    ("cardboard", ["종이박스", "택배 상자", "골판지", "이사박스"], ["cardboard box", "delivery box", "carton"],
     "recycle", "paper", 1, ["이사박스"], {"small": ["일반규격"], "medium": ["일반규격"], "large": ["일반규격"]}, None, "r"),
    ("paper", ["종이", "신문지", "책", "복사용지", "종이류"], ["paper", "newspaper", "books", "printer paper"], "recycle", "paper", 1, [],
     {"small": [], "medium": [], "large": []}, None, "r"),
    ("plastic_bottle", ["페트병", "생수병", "플라스틱병"], ["PET bottle", "plastic bottle", "water bottle"],
     "recycle", "plastic", 0.05, [], {"small": [], "medium": [], "large": []}, None, "r"),
    ("vinyl", ["비닐", "비닐봉지", "포장 비닐", "에어캡"], ["plastic bag", "vinyl", "bubble wrap"], "recycle", "vinyl", 0.2, [],
     {"small": [], "medium": [], "large": []}, None, "r"),
    ("can", ["캔", "음료 캔", "철캔", "알루미늄 캔"], ["can", "aluminium can", "tin can"], "recycle", "metal", 0.05, [],
     {"small": [], "medium": [], "large": []}, None, "r"),
    ("glass_bottle", ["유리병", "소주병", "맥주병"], ["glass bottle", "soju bottle", "beer bottle"], "recycle", "glass", 0.4, [],
     {"small": [], "medium": [], "large": []}, None, "r"),
    ("styrofoam", ["스티로폼", "택배 스티로폼", "아이스박스"], ["styrofoam", "foam box"], "recycle", "styrofoam", 0.5,
     ["아이스박스"], {"small": ["0.5m 미만", "30L 미만"], "medium": ["1m 미만", "30L 이상"], "large": ["1m 이상", "50L 이상"]}, None, "r"),
    ("textile", ["옷", "헌 옷", "의류"], ["clothes", "old clothes", "textile"], "recycle", "textile", 1, [],
     {"small": [], "medium": [], "large": []}, None, "rd"),
    ("small_metal", ["고철", "철제 용품", "금속"], ["scrap metal", "iron"], "recycle", "metal", 2, [], {"small": [], "medium": [], "large": []}, None, "r"),
    ("cable", ["케이블", "충전기", "전선", "어댑터"], ["cable", "charger", "wire", "adapter"], "recycle", "metal", 0.3, [], {"small": [], "medium": [], "large": []}, None, "re"),
    ("phone", ["휴대폰", "핸드폰", "휴대전화", "스마트폰"], ["mobile phone", "smartphone", "cell phone"], "recycle", "appliance", 0.2, [],
     {"small": [], "medium": [], "large": []}, (10000, 200000), "re"),
    ("keyboard", ["키보드", "마우스"], ["keyboard", "mouse"], "recycle", "appliance", 1, [], {"small": [], "medium": [], "large": []}, None, "re"),
]

CAT_KO = {
    "furniture": "가구", "appliance": "가전", "other": "기타", "sport": "운동·레저",
    "baby": "유아", "textile": "섬유", "hazard": "유해", "recycle": "재활용",
}


def build_catalog():
    items = []
    for (iid, ko, en, cat, mat, kg, fee_names, specs, resale, flags) in ITEMS:
        rec = {
            "id": iid,
            "ko": ko,
            "en": en,
            "cat": cat,
            "catKo": CAT_KO.get(cat, "기타"),
            "mat": mat,
            "kg": kg,
            "fee": fee_names,
            "spec": specs,
            "resale": list(resale) if resale else None,
            "flags": flags,
        }
        items.append(rec)
    return items


def main():
    os.makedirs(OUT, exist_ok=True)
    fees = {"districts": []}
    for d in DISTRICTS:
        rows = load_rows(d["file"])
        rec = {k: v for k, v in d.items() if k != "file"}
        rec["rows"] = rows
        rec["rowCount"] = len(rows)
        fees["districts"].append(rec)

    with open(os.path.join(OUT, "fees.json"), "w", encoding="utf-8") as f:
        json.dump(fees, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(OUT, "catalog.json"), "w", encoding="utf-8") as f:
        json.dump({"items": build_catalog()}, f, ensure_ascii=False, separators=(",", ":"))

    for d in fees["districts"]:
        print(f"{d['id']:10s} rows={d['rowCount']:4d}  effective={d['effective']}")
    print("catalog items:", len(ITEMS))


if __name__ == "__main__":
    main()
