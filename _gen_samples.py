#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Infogate 표본 대장(KO/EN)을 만든다. 모두 가상의 기관·사람·번호입니다."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent

HEAD_KO = ["이용번호", "이용일시", "이용기관", "부서", "사무명", "행정정보", "제공기관", "근거법령", "사전동의",
           "동의일", "동의예외사유", "대상자", "이용자", "이용건수", "승인번호", "승인만료일", "보존기간",
           "접근권한", "보안조치", "목적외이용", "점검일", "비고"]
HEAD_EN = ["Use no", "Used at", "Using agency", "Department", "Task", "Administrative information", "Providing agency",
           "Legal basis", "Prior consent", "Consent date", "Consent exception", "Data subject", "Operator", "Queries",
           "Approval no", "Approval expires", "Retention (yr)", "Access right", "Safeguards", "Use outside purpose",
           "Reviewed on", "Note"]

B = "전자정부법 제36조"
CLEAN = [
    ["2026-1001", "2026-09-02 09:20", "성남시 수정구청", "민원여권과", "여권 발급", "주민등록표", "행정안전부", B, "동의", "2026-09-02", "", "S-1001", "김민정", 1, "AP-2025-101", "2027-06-30", 5, "조회", "출력물 관리", "없음", "2026-03-12", ""],
    ["2026-1002", "2026-09-04 10:05", "성남시 수정구청", "복지정책과", "기초생활보장 수급자 확인", "건강보험 자격", "국민건강보험공단", B, "서면동의", "2026-09-04", "", "S-1002", "이정호", 2, "AP-2025-102", "2027-06-30", 5, "조회", "암호화 전송", "없음", "2026-03-12", ""],
    ["2026-1003", "2026-09-08 14:30", "성남시 분당구청", "세무과", "지방세 감면 확인", "소득금액", "국세청", B, "동의", "2026-09-08", "", "S-2201", "박서연", 3, "AP-2025-103", "2027-06-30", 5, "조회", "접근권한 분리", "없음", "2026-03-20", ""],
    ["2026-1004", "2026-09-11 11:15", "성남시 분당구청", "건축과", "건축물대장 확인", "건축물대장", "국토교통부", "건축법 제38조", "불필요", "", "공시성 행정정보(지침 제28조②)", "B-3001", "정우진", 1, "AP-2025-104", "2027-06-30", 5, "조회", "해당없음", "없음", "2026-03-20", ""],
    ["2026-1005", "2026-09-15 15:40", "성남시 중원구청", "자치행정과", "주민등록 사실 확인", "주민등록표", "행정안전부", B, "전자동의", "2026-09-15", "", "S-1005", "한지수", 1, "AP-2025-105", "2027-06-30", 5, "조회", "암호화 전송", "없음", "2026-04-02", ""],
    ["2026-1006", "2026-09-22 09:50", "성남시 중원구청", "일자리과", "국민연금 가입 확인", "국민연금 가입이력", "국민연금공단", B, "동의", "2026-09-22", "", "S-1006", "오세라", 1, "AP-2025-106", "2027-06-30", 5, "조회", "출력물 관리", "없음", "2026-04-02", ""],
    ["2026-1007", "2026-10-06 13:20", "용인시 처인구청", "토지정보과", "토지대장 확인", "토지대장", "국토교통부", "공간정보의 구축 및 관리 등에 관한 법률 제2조", "불필요", "", "공시성 행정정보(지침 제28조②)", "L-4001", "배지훈", 4, "AP-2025-107", "2027-06-30", 5, "조회", "해당없음", "없음", "2026-04-15", ""],
    ["2026-1008", "2026-10-12 16:10", "용인시 처인구청", "세정과", "사업자등록 확인", "사업자등록정보", "국세청", B, "서면동의", "2026-10-12", "", "S-1008", "문하늘", 1, "AP-2025-108", "2027-06-30", 5, "조회", "암호화 전송", "없음", "2026-04-15", ""],
    ["2026-1009", "2026-10-20 10:40", "안양시 만안구청", "복지과", "의료급여 수급 확인", "건강보험 자격", "국민건강보험공단", B, "동의", "2026-10-20", "", "S-1009", "강예린", 2, "AP-2025-109", "2027-06-30", 5, "조회", "접근권한 분리", "없음", "2026-05-08", ""],
    ["2026-1010", "2026-10-27 14:05", "안양시 만안구청", "교통과", "차량 소유 확인", "자동차 등록원부", "국토교통부", B, "동의", "2026-10-27", "", "S-1010", "윤재호", 1, "AP-2025-110", "2027-06-30", 5, "조회", "출력물 관리", "없음", "2026-05-08", ""],
    ["2026-1011", "2026-11-03 09:10", "광주시청", "민원과", "주민등록 등본 확인", "주민등록표", "행정안전부", B, "동의", "2026-11-03", "", "S-1011", "서지안", 1, "AP-2025-111", "2027-06-30", 5, "조회", "암호화 전송", "없음", "2026-05-20", ""],
    ["2026-1012", "2026-11-10 11:35", "광주시청", "도시과", "토지이용계획 확인", "토지이용계획정보", "국토교통부", "토지이용규제 기본법 제12조", "불필요", "", "공시성 행정정보(지침 제28조②)", "L-5001", "임태윤", 3, "AP-2025-112", "2027-06-30", 5, "조회", "해당없음", "없음", "2026-05-20", ""],
    ["2026-1013", "2026-11-18 15:55", "화성시청", "허가과", "주민등록 확인", "주민등록표", "행정안전부", B, "동의", "2026-11-18", "", "S-1013", "조은비", 1, "AP-2025-113", "2027-06-30", 5, "조회", "접근권한 분리", "없음", "2026-06-01", ""],
    ["2026-1014", "2026-11-25 10:20", "화성시청", "건축과", "건축물대장 확인", "건축물대장", "국토교통부", "건축법 제38조", "불필요", "", "공시성 행정정보(지침 제28조②)", "B-6001", "구자철", 1, "AP-2025-114", "2027-06-30", 5, "조회", "해당없음", "없음", "2026-06-01", ""],
]

FAULTS = {
    2: {"이용자": "", "비고": "이용자 공란"},
    3: {"사전동의": "미동의", "동의일": "", "비고": "개인정보인데 사전동의 없음"},
    4: {"근거법령": "기관 내부 지침", "비고": "조문 없는 근거"},
    5: {"승인번호": "", "대상자": "", "비고": "승인번호·대상자 공란"},
    6: {"승인만료일": "2026-10-31", "이용자": "", "비고": "승인 만료 뒤 이용"},
    7: {"이용일시": "2026-11-05 23:40", "대상자": "S-2201", "비고": "심야 23:40 이용"},
    8: {"이용일시": "2026-11-08 10:15", "대상자": "S-2201", "비고": "일요일 이용"},
    9: {"이용건수": 120, "이용자": "", "비고": "하루 120건 조회"},
    10: {"보존기간": 3, "비고": "보존기간 3년(기준 5년)"},
    11: {"목적외이용": "있음", "비고": "사무 목적 외 이용"},
    12: {"보안조치": "", "비고": "보안조치 미기재"},
    13: {"점검일": "2025-03-02", "비고": "연간 점검 1년 경과"},
    14: {"승인만료일": "2026-12-31", "점검일": "", "비고": "만료 임박, 점검일 없음"},
}

NAMES = {
    "성남시 수정구청": "Seongnam Sujeong-gu Office", "성남시 분당구청": "Seongnam Bundang-gu Office",
    "성남시 중원구청": "Seongnam Jungwon-gu Office", "용인시 처인구청": "Yongin Cheoin-gu Office",
    "안양시 만안구청": "Anyang Manan-gu Office", "광주시청": "Gwangju City Hall", "화성시청": "Hwaseong City Hall",
    "민원여권과": "Civil Service & Passport Div.", "복지정책과": "Welfare Policy Div.", "세무과": "Tax Div.",
    "건축과": "Building Div.", "자치행정과": "Local Administration Div.", "일자리과": "Employment Div.",
    "토지정보과": "Land Information Div.", "세정과": "Tax Collection Div.", "복지과": "Welfare Div.",
    "교통과": "Transport Div.", "민원과": "Civil Service Div.", "도시과": "Urban Planning Div.", "허가과": "Permits Div.",
    "여권 발급": "Passport issuance", "기초생활보장 수급자 확인": "Basic livelihood recipient check",
    "지방세 감면 확인": "Local tax reduction check", "건축물대장 확인": "Building register check",
    "주민등록 사실 확인": "Resident registration check", "국민연금 가입 확인": "National pension membership check",
    "토지대장 확인": "Land register check", "사업자등록 확인": "Business registration check",
    "의료급여 수급 확인": "Medical aid eligibility check", "차량 소유 확인": "Vehicle ownership check",
    "주민등록 등본 확인": "Resident registration copy check", "토지이용계획 확인": "Land use plan check",
    "주민등록 확인": "Resident registration check", "주민등록표": "Resident register", "건강보험 자격": "Health insurance eligibility",
    "소득금액": "Income amount", "건축물대장": "Building register", "국민연금 가입이력": "National pension record",
    "토지대장": "Land register", "사업자등록정보": "Business registration", "자동차 등록원부": "Vehicle register",
    "토지이용계획정보": "Land use plan information",
    "행정안전부": "Ministry of the Interior and Safety", "국민건강보험공단": "National Health Insurance Service",
    "국세청": "National Tax Service", "국토교통부": "Ministry of Land, Infrastructure and Transport",
    "국민연금공단": "National Pension Service",
    "전자정부법 제36조": "Electronic Government Act, Art. 36",
    "건축법 제38조": "Building Act, Art. 38",
    "공간정보의 구축 및 관리 등에 관한 법률 제2조": "Act on Establishment and Management of Spatial Data, Art. 2",
    "토지이용규제 기본법 제12조": "Framework Act on Land Use Regulation, Art. 12",
    "동의": "Consent", "서면동의": "Written consent", "전자동의": "Electronic consent", "미동의": "No consent",
    "불필요": "Not required", "공시성 행정정보(지침 제28조②)": "Public information (Guideline Art. 28(2))",
    "조회": "Read", "출력물 관리": "Print handling", "암호화 전송": "Encrypted transfer",
    "접근권한 분리": "Separated access rights", "해당없음": "N/A",
    "없음": "None", "있음": "Yes",
    "이용자 공란": "Operator blank", "개인정보인데 사전동의 없음": "Personal data with no prior consent",
    "조문 없는 근거": "Basis with no article", "기관 내부 지침": "Internal agency guideline", "승인번호·대상자 공란": "Approval no. and subject blank",
    "승인 만료 뒤 이용": "Used after approval expired", "심야 23:40 이용": "Used at 23:40",
    "일요일 이용": "Used on a Sunday", "하루 120건 조회": "120 queries in one record",
    "보존기간 3년(기준 5년)": "Retention 3 years (5 required)", "사무 목적 외 이용": "Used outside the task purpose",
    "보안조치 미기재": "Safeguards blank", "연간 점검 1년 경과": "Annual review over a year old",
    "만료 임박, 점검일 없음": "Approval expiring, no review date",
}


def build(faults: dict) -> list[list]:
    rows = []
    for i, r in enumerate(CLEAN, start=1):
        row = dict(zip(HEAD_KO, list(r) + [""] * (len(HEAD_KO) - len(r))))
        for k, v in faults.get(i, {}).items():
            row[k] = v
        rows.append([row[h] for h in HEAD_KO])
    return rows


def to_en(rows: list[list]) -> list[list]:
    out = []
    for r in rows:
        d = dict(zip(HEAD_KO, r))
        for k in ("이용기관", "부서", "사무명", "행정정보", "제공기관", "근거법령", "사전동의", "동의예외사유",
                  "접근권한", "보안조치", "목적외이용", "비고"):
            d[k] = NAMES.get(d[k], d[k])
        out.append([d[h] for h in HEAD_KO])
    return out


def csv(head, rows):
    def q(v):
        s = "" if v is None else str(v)
        return '"' + s.replace('"', '""') + '"' if any(c in s for c in ',"\n') else s
    return "\n".join([",".join(q(h) for h in head)] + [",".join(q(v) for v in r) for r in rows]) + "\n"


def block(name, head, rows):
    lines = [f"const {name} = [", f"  /* {head[0]} … {head[-1]} */"]
    for r in rows:
        lines.append("  [" + ", ".join(json.dumps(str(v), ensure_ascii=False) for v in r) + "],")
    lines.append("];")
    return "\n".join(lines)


def main():
    bad, clean = build(FAULTS), build({})
    bad_en, clean_en = to_en(bad), to_en(clean)
    src = f"""/* 표본 행정정보 공동이용 대장 — 모두 가상의 기관·사람·번호입니다. 실제 기관의 대장이 아닙니다. */
const HEAD_KO = {json.dumps(HEAD_KO, ensure_ascii=False)};
const HEAD_EN = {json.dumps(HEAD_EN, ensure_ascii=False)};

{block("BAD_KO", HEAD_KO, bad)}
{block("BAD_EN", HEAD_EN, bad_en)}
{block("CLEAN_KO", HEAD_KO, clean)}
{block("CLEAN_EN", HEAD_EN, clean_en)}

const join = (head, rows) =>
  [head.join(","), ...rows.map((r) => r.map((v) => (/[",\\n]/.test(String(v)) ? `"${{String(v).replace(/"/g, '""')}}"` : String(v))).join(","))].join("\\n") + "\\n";

export const SAMPLE_BAD_KO = join(HEAD_KO, BAD_KO);
export const SAMPLE_CLEAN_KO = join(HEAD_KO, CLEAN_KO);
export const SAMPLE_BAD_EN = join(HEAD_EN, BAD_EN);
export const SAMPLE_CLEAN_EN = join(HEAD_EN, CLEAN_EN);

export function sample(kind, lang = "ko") {{
  const e = lang === "en";
  if (kind === "clean") return e ? SAMPLE_CLEAN_EN : SAMPLE_CLEAN_KO;
  return e ? SAMPLE_BAD_EN : SAMPLE_BAD_KO;
}}

export const SAMPLE_META = {{ items: {len(bad)}, fields: {len(HEAD_KO)} }};
"""
    (ROOT / "data" / "samples.js").write_text(src, encoding="utf-8")
    print("wrote data/samples.js", len(bad), "rows")


if __name__ == "__main__":
    main()
