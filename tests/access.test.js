import { describe, it, expect } from "vitest";
import {
  analyze, parseNumber, parseDate, parseTime, fmtDate, hasText, classifyRow,
  basisHasArticle, isPersonalInfo, isWeekend, isNight, toCsv, gradeOf, bandOf,
  AXES, STAGES, LIMITS, parseTable, parseCsvLine, RULE_DATE,
} from "../assets/access.js";
import {
  SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN,
} from "../data/samples.js";

const bad = analyze(SAMPLE_BAD_KO);
const clean = analyze(SAMPLE_CLEAN_KO);
const badEn = analyze(SAMPLE_BAD_EN);
const cleanEn = analyze(SAMPLE_CLEAN_EN);

const row = (over = {}) => ({
  noRaw: "A-01", whenRaw: "2026-09-02 09:20", orgRaw: "성남시 수정구청", deptRaw: "민원여권과",
  taskRaw: "여권 발급", infoRaw: "주민등록표", holderRaw: "행정안전부", basisRaw: "전자정부법 제36조",
  consentRaw: "동의", consentDateRaw: "2026-09-02", consentWhyRaw: "", subjectRaw: "S-1001",
  userRaw: "김민정", countRaw: "1", approvalRaw: "AP-2025-101", expiryRaw: "2027-06-30",
  retentionRaw: "5", accessRaw: "조회", securityRaw: "출력물 관리", purposeRaw: "없음",
  checkRaw: "2026-03-12", noteRaw: "",
  ...over,
});

describe("값 해석", () => {
  it("쉼표·단위가 붙은 수를 읽는다", () => {
    expect(parseNumber("1,200")).toBe(1200);
    expect(parseNumber("5년")).toBe(5);
    expect(parseNumber("120건")).toBe(120);
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("없음")).toBeNull();
  });

  it("날짜와 시각을 함께 읽는다", () => {
    expect(parseDate("2026-11-05 23:40")).toBe(Date.UTC(2026, 10, 5));
    expect(parseDate("2026.11.5.")).toBe(Date.UTC(2026, 10, 5));
    expect(parseTime("2026-11-05 23:40")).toEqual({ h: 23, m: 40 });
    expect(parseTime("2026-11-05 09시 5분")).toEqual({ h: 9, m: 5 });
    expect(parseTime("2026-11-05")).toBeNull();
  });

  it("근거 법령의 조문을 가린다", () => {
    expect(basisHasArticle("전자정부법 제36조")).toBe(true);
    expect(basisHasArticle("민원 처리에 관한 법률 시행령 제12조")).toBe(true);
    expect(basisHasArticle("Electronic Government Act, Art. 36")).toBe(true);
    expect(basisHasArticle("기관 내부 지침")).toBe(false);
    expect(basisHasArticle("")).toBe(false);
  });

  it("공시성 정보를 개인정보에서 뺀다", () => {
    expect(isPersonalInfo("주민등록표")).toBe(true);
    expect(isPersonalInfo("건강보험 자격")).toBe(true);
    expect(isPersonalInfo("건축물대장")).toBe(false);
    expect(isPersonalInfo("토지대장")).toBe(false);
    expect(isPersonalInfo("Building register")).toBe(false);
    expect(isPersonalInfo("Resident register")).toBe(true);
  });

  it("심야와 휴일을 가린다", () => {
    expect(isNight({ h: 23, m: 0 })).toBe(true);
    expect(isNight({ h: 5, m: 59 })).toBe(true);
    expect(isNight({ h: 9, m: 0 })).toBe(false);
    expect(isWeekend(Date.UTC(2026, 10, 8))).toBe(true);
    expect(isWeekend(Date.UTC(2026, 10, 9))).toBe(false);
  });

  it("기준과 배점이 100점에 맞는다", () => {
    expect(LIMITS.retentionYears).toBe(5);
    expect(LIMITS.expiryWarnDays).toBe(60);
    expect(LIMITS.volumeHigh).toBe(50);
    expect(LIMITS.repeatMin).toBe(3);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(STAGES.length).toBe(8);
    expect(RULE_DATE).toBe("2026-12-10");
  });

  it("쉼표·탭과 따옴표를 읽는다", () => {
    expect(parseCsvLine('a,"b,c",d', ",")).toEqual(["a", "b,c", "d"]);
    const t = parseTable("이용번호\t사무명\t이용건수\nA-1\t여권 발급\t1");
    expect(t.ok).toBe(true);
    expect(t.rows[0].countRaw).toBe("1");
  });
});

describe("행의 성격", () => {
  it("승인 유효기간을 이용일과 견준다", () => {
    expect(classifyRow(row()).expired).toBe(false);
    expect(classifyRow(row({ expiryRaw: "2026-08-31" })).expired).toBe(true);
    expect(classifyRow(row({ expiryRaw: "2026-11-01" })).expirySoon).toBe(true);
  });

  it("개인정보의 동의를 가린다", () => {
    expect(classifyRow(row({ consentRaw: "미동의", consentDateRaw: "" })).consentMissing).toBe(true);
    expect(classifyRow(row({ infoRaw: "건축물대장", consentRaw: "불필요", consentWhyRaw: "공시성" })).consentMissing).toBe(false);
    expect(classifyRow(row({ consentRaw: "불필요" })).exemptNoReason).toBe(true);
    expect(classifyRow(row({ consentDateRaw: "" })).consentDateMissing).toBe(true);
  });

  it("목적 외 이용을 읽는다", () => {
    expect(classifyRow(row({ purposeRaw: "있음" })).purposeOut).toBe(true);
    expect(classifyRow(row({ purposeRaw: "없음" })).purposeOut).toBe(false);
  });

  it("다량 조회를 가른다", () => {
    expect(classifyRow(row({ countRaw: "120" })).countHigh).toBe(true);
    expect(classifyRow(row({ countRaw: "12" })).countHigh).toBe(false);
  });

  it("5년 보존과 점검 주기를 본다", () => {
    expect(classifyRow(row({ retentionRaw: "3" })).retentionShort).toBe(true);
    expect(classifyRow(row({ retentionRaw: "5" })).retentionShort).toBe(false);
    expect(classifyRow(row({ checkRaw: "2025-03-02" })).checkStale).toBe(true);
    expect(classifyRow(row({ checkRaw: "2026-03-02" })).checkStale).toBe(false);
  });

  it("보안조치의 해당없음을 빈칸과 구분한다", () => {
    expect(classifyRow(row({ securityRaw: "해당없음" })).securityMissing).toBe(false);
    expect(classifyRow(row({ securityRaw: "" })).securityMissing).toBe(true);
    expect(classifyRow(row({ securityRaw: "없음" })).securityMissing).toBe(true);
  });

  it("심야·휴일 이용을 표시한다", () => {
    expect(classifyRow(row({ whenRaw: "2026-11-05 23:40" })).night).toBe(true);
    expect(classifyRow(row({ whenRaw: "2026-11-08 10:15" })).weekend).toBe(true);
  });
});

describe("표본 판정", () => {
  it("어긋난 표본은 B 84.0 · 지적 15건", () => {
    expect(bad.ok).toBe(true);
    expect(bad.score).toBe(84);
    expect(bad.grade).toBe("B");
    expect(bad.findings.length).toBe(15);
    expect(bad.stats.rows).toBe(14);
    expect(bad.stats.totalCount).toBe(141);
    expect(bad.stats.personal).toBe(10);
    expect(bad.stats.consentMissing).toBe(1);
    expect(bad.stats.night).toBe(1);
  });

  it("요건을 갖춘 표본은 100.0 A+", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.findings.length).toBe(0);
    expect(clean.band).toBe("ready");
  });

  it("영문판이 같은 수치를 낸다", () => {
    expect(badEn.score).toBe(bad.score);
    expect(badEn.findings.length).toBe(bad.findings.length);
    expect(badEn.stats.personal).toBe(bad.stats.personal);
    expect(cleanEn.score).toBe(100);
    expect(cleanEn.findings.length).toBe(0);
  });

  it("머리글이 없으면 오류를 낸다", () => {
    expect(analyze("가,나,다\n1,2,3").error).toBe("header");
    expect(analyze("").error).toBe("empty");
  });

  it("지적을 심각도 순으로 놓는다", () => {
    const order = { high: 0, med: 1, low: 2 };
    const ranks = bad.findings.map((f) => order[f.severity]);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it("CSV로 같은 수의 행을 내보낸다", () => {
    const csv = toCsv(bad);
    expect(csv.split("\n").filter((l) => l.trim()).length).toBe(15);
    expect(csv.split("\n")[0]).toContain("근거법령");
    expect(csv).toContain("여권 발급");
  });

  it("등급 경계가 규칙과 맞는다", () => {
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(bandOf(95)).toBe("ready");
    expect(bandOf(80)).toBe("partial");
    expect(bandOf(95, true)).toBe("blocked");
    expect(fmtDate(Date.UTC(2026, 11, 10))).toBe("2026-12-10");
  });

  it("텍스트 판정 도우미가 있다", () => {
    expect(hasText("주민등록표")).toBe(true);
    expect(hasText("해당없음")).toBe(false);
  });
});
