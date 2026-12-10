/*!
 * access.js — 공공기관 행정정보 공동이용 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·STAGES·classifyRow 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거
 *  · 「전자정부법」 제36조: 행정정보의 공동이용 — 이용기관의 요청과 제공기관의 승인, 목적 범위 안의 이용
 *  · 같은 법 제42조: 개인정보인 행정정보를 공동이용할 때 정보주체의 사전동의(예외는 같은 조 제2항·시행령 제49조제2항)
 *  · 「전자정부법 시행령」 제51조: 공동이용 기록의 유지·관리 — ① 사무의 명칭 ② 행정정보의 명칭
 *    ③ 정보별 공동이용 횟수 ④ 사무를 수행할 근거 법령
 *  · 「행정정보 공동이용 지침」(행정안전부 예규)
 *    - 제9조·제10조: 공동이용 신청과 심사, 제12조: 승인 사무의 등록(사무명·행정정보·보유기관·이용기관·근거·보존기간)
 *    - 제21조: 접근권한의 신청·승인, 제28조: 정보주체의 사전동의(별지 제8호서식)
 *    - 제36조: 공동이용 기록의 관리 — 법령에 보존기간이 있으면 그 기간, 없으면 「공공기록물 관리에 관한
 *      법률 시행령」 별표 1, 합의가 있으면 그 기간, 그 밖에는 5년
 *  · 「개인정보 보호법」 제18조(목적 외 이용·제공 제한), 제21조(파기), 제29조(안전성 확보조치)
 *
 * 이 도구는 대장에 적힌 승인·근거·동의·이용 기록만 셉니다. 공동이용이 적법했는지, 개인정보 침해가
 * 있었는지를 새로 판정하지 않으며, 개인정보 보호 담당자와 기관의 판단이 우선입니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const TODAY = Date.UTC(2026, 11, 10);

export const LIMITS = {
  retentionYears: 5,
  expiryWarnDays: 60,
  checkDays: 365,
  volumeHigh: 50,
  repeatMin: 3,
  nightFrom: 22,
  nightTo: 6,
};

export const AXES = [
  { key: "approval", ko: "사무 승인", en: "Task approval", max: 12 },
  { key: "basis", ko: "근거 법령", en: "Legal basis", max: 14 },
  { key: "consent", ko: "사전동의", en: "Prior consent", max: 14 },
  { key: "scope", ko: "이용 범위", en: "Scope of use", max: 12 },
  { key: "record", ko: "이용 기록", en: "Use record", max: 14 },
  { key: "vigilance", ko: "이상 이용", en: "Anomalous use", max: 12 },
  { key: "security", ko: "보안·보존", en: "Security & retention", max: 12 },
  { key: "renew", ko: "갱신·점검", en: "Renewal & review", max: 10 },
];

export const STAGES = [
  { key: "approval", ko: "승인", en: "Approval" },
  { key: "basis", ko: "근거", en: "Basis" },
  { key: "consent", ko: "동의", en: "Consent" },
  { key: "scope", ko: "범위", en: "Scope" },
  { key: "record", ko: "기록", en: "Record" },
  { key: "vigilance", ko: "점검", en: "Review" },
  { key: "security", ko: "보안", en: "Security" },
  { key: "renew", ko: "갱신", en: "Renewal" },
];

/* 공시성 행정정보 — 누구든지 서류로 발급·열람할 수 있어 사전동의를 받지 않는 정보(지침 제28조②). */
const PUBLIC_INFO = /(법인\s*등기|부동산\s*등기|토지대장|임야대장|지적도|건축물대장|토지이용계획|공시지가|개별주택가격|공동주택가격|상업등기|corporate register|real estate register|land register|land use plan|official land price|housing price|building register)/i;

const COLS = {
  no: ["이용번호", "관리번호", "조회번호", "no", "ref no", "access no", "use no"],
  when: ["이용일시", "이용일", "조회일시", "조회일", "used at", "used on", "access time"],
  org: ["이용기관", "기관", "org", "agency", "using agency"],
  dept: ["부서", "담당부서", "처리과", "dept", "department", "division"],
  task: ["사무명", "이용사무", "업무명", "task", "service", "task name"],
  info: ["행정정보", "공동이용정보", "정보명", "information", "administrative information", "info"],
  holder: ["제공기관", "보유기관", "제공", "holder", "providing agency", "data holder"],
  basis: ["근거법령", "법적근거", "근거", "basis", "legal basis", "statute"],
  consent: ["사전동의", "동의여부", "동의", "consent", "prior consent"],
  consentDate: ["동의일", "동의일자", "consent date", "consent on"],
  consentWhy: ["동의예외사유", "예외사유", "consent exception", "exception reason"],
  subject: ["대상자", "대상자번호", "민원인", "subject", "data subject"],
  user: ["이용자", "담당자", "조회자", "user", "operator", "staff"],
  count: ["이용건수", "건수", "조회건수", "count", "queries", "records"],
  approval: ["승인번호", "사무승인번호", "approval", "approval no", "registration no"],
  expiry: ["승인만료일", "승인유효기간", "만료일", "expiry", "valid until", "approval expires"],
  retention: ["보존기간", "보존연한", "retention", "retention years", "retention (yr)", "retention yr"],
  access: ["접근권한", "권한", "access", "access right"],
  security: ["보안조치", "보호조치", "security", "safeguards"],
  purpose: ["목적외이용", "목적외", "purpose", "outside purpose", "use outside purpose"],
  check: ["점검일", "실태점검일", "자체점검일", "reviewed", "reviewed on", "review date", "audit date"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;
const YES_WORD = /(동의|서면|전자|예|있음|완료|yes|consent|agreed|written|electronic)/i;
const NO_WORD = /(미동의|거부|없음|아니오|no|refused|not)/i;

export function parseNumber(raw) {
  const s = norm(raw).replace(/,/g, "").replace(/[건년명원]/g, "");
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const d = s.match(/(\d{4})\D{1,3}(\d{1,2})\D{1,3}(\d{1,2})/);
  if (!d) return null;
  const y = Number(d[1]);
  const mo = Number(d[2]);
  const day = Number(d[3]);
  if (mo < 1 || mo > 12 || day < 1 || day > 31) return null;
  return Date.UTC(y, mo - 1, day);
}

export function parseTime(raw) {
  const s = norm(raw);
  if (!s) return null;
  const m = s.match(/(\d{1,2})\s*[:시]\s*(\d{1,2})?/);
  if (!m) return null;
  const h = Number(m[1]);
  const mi = m[2] === undefined ? 0 : Number(m[2]);
  if (h > 23 || mi > 59) return null;
  return { h, m: mi };
}

export function fmtDate(ms) {
  if (ms === null || ms === undefined) return "—";
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

export function daysBetween(a, b) {
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86400000);
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

export function isWeekend(ms) {
  if (ms === null) return false;
  const d = new Date(ms).getUTCDay();
  return d === 0 || d === 6;
}

export function isNight(time) {
  if (!time) return false;
  return time.h >= LIMITS.nightFrom || time.h < LIMITS.nightTo;
}

/* 근거 법령에 조문이 적혔는가 (예: 「전자정부법」 제36조, 민원처리에 관한 법률 시행령 제12조) */
export function basisHasArticle(raw) {
  const s = norm(raw);
  return /(법|령|규칙|조례|규정|고시|지침|법률)[^,·;]{0,30}제\s*\d+\s*조/.test(s)
    || /\b(act|decree|rule|ordinance|regulation|guideline)\b.{0,90}?\b(article?|art)\.?\s*\d+/i.test(s);
}

export function isPersonalInfo(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return false;
  if (PUBLIC_INFO.test(s)) return false;
  return true;
}

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.no === undefined && map.task === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

const round1 = (v) => Math.round(v * 10) / 10;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const when = parseDate(row.whenRaw);
  const time = parseTime(row.whenRaw);
  const expiry = parseDate(row.expiryRaw);
  const consentDate = parseDate(row.consentDateRaw);
  const check = parseDate(row.checkRaw);
  const count = parseNumber(row.countRaw);
  const retention = parseNumber(row.retentionRaw);
  const consentText = norm(row.consentRaw);
  const exempt = /(불필요|면제|예외|exempt)/i.test(consentText);
  const consented = YES_WORD.test(consentText) && !NO_WORD.test(consentText) && !exempt;
  const refused = /(거부|refus)/i.test(consentText);
  const personal = isPersonalInfo(row.infoRaw);
  const basis = norm(row.basisRaw);
  const purposeText = norm(row.purposeRaw);
  const purposeOut = /(있음|있|yes|use[d]? outside|목적\s*외\s*사용)/i.test(purposeText) && !/^없음|^없|^no$/i.test(purposeText);
  const accessText = norm(row.accessRaw);
  const securityText = norm(row.securityRaw);
  const securityNA = /^(해당없음|해당\s*없음|n\/a|na|not applicable)$/i.test(securityText);
  const securityMissing = (!hasText(row.securityRaw) && !securityNA) || /^(없음|미조치|no|none)$/i.test(securityText);
  const expiryDays = daysBetween(when, expiry);

  return {
    when, time, expiry, consentDate, check, count, retention,
    hour: time ? time.h : null,
    minute: time ? time.m : null,
    night: isNight(time),
    weekend: isWeekend(when),
    personal, exempt, consented, refused,
    basis, basisMissing: !hasText(row.basisRaw), basisWeak: hasText(row.basisRaw) && !basisHasArticle(row.basisRaw),
    purposeOut,
    securityMissing,
    countHigh: count !== null && count >= LIMITS.volumeHigh,
    retentionMissing: retention === null,
    retentionShort: retention !== null && retention < LIMITS.retentionYears,
    approvalMissing: !hasText(row.approvalRaw),
    expiryMissing: expiry === null,
    expired: expiry !== null && when !== null && expiry < when,
    expirySoon: expiry !== null && when !== null && expiry >= when && expiryDays <= LIMITS.expiryWarnDays,
    checkMissing: check === null,
    checkStale: check !== null && daysBetween(check, TODAY) !== null && daysBetween(check, TODAY) > LIMITS.checkDays,
    consentMissing: personal && !consented && !exempt,
    consentDateMissing: consented && consentDate === null,
    exemptNoReason: exempt && !hasText(row.consentWhyRaw),
    whenFuture: when !== null && when > TODAY,
    hasNo: hasText(row.noRaw), hasWhen: when !== null, hasOrg: hasText(row.orgRaw), hasTask: hasText(row.taskRaw),
    hasInfo: hasText(row.infoRaw), hasHolder: hasText(row.holderRaw), hasSubject: hasText(row.subjectRaw),
    hasUser: hasText(row.userRaw), hasCount: count !== null && count > 0, hasAccess: hasText(row.accessRaw),
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

/* ── 판정 ─────────────────────────────────────────────── */
export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    const list = Array.isArray(row) ? row : row == null ? [] : [row];
    for (const v of list) if (!f.rows.includes(v)) f.rows.push(v);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = f.data[k] === undefined ? v : Math.max(v, f.data[k]);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);
  const subjectSeen = new Map();
  for (const r of rows) {
    if (hasText(r.subjectRaw)) {
      const k = norm(r.subjectRaw);
      if (!subjectSeen.has(k)) subjectSeen.set(k, []);
      subjectSeen.get(k).push(r.i);
    }
  }

  for (const r of rows) {
    const c = classifyRow(r);
    const who = { sample: r.taskRaw || r.noRaw || `#${r.i}` };

    /* 1 — 사무 승인 */
    if (c.approvalMissing) { flag("approval", r.i); add("approval_missing", "high", r.i, who); }
    if (c.expired) { flag("approval", r.i); add("approval_expired", "high", r.i, { sample: who.sample, value: fmtDate(c.expiry) }); }
    else if (c.expirySoon) { flag("approval", r.i); add("approval_soon", "med", r.i, { sample: who.sample, value: fmtDate(c.expiry), days: daysBetween(c.when, c.expiry) }); }
    if (!c.hasOrg) { flag("approval", r.i); add("org_missing", "low", r.i, who); }

    /* 2 — 근거 법령 */
    if (c.basisMissing) { flag("basis", r.i); add("basis_missing", "high", r.i, who); }
    else if (c.basisWeak) { flag("basis", r.i); add("basis_weak", "med", r.i, { sample: who.sample, value: c.basis }); }

    /* 3 — 사전동의 */
    if (c.consentMissing) { flag("consent", r.i); add("consent_missing", "high", r.i, { sample: who.sample, info: r.infoRaw }); }
    else if (c.exemptNoReason) { flag("consent", r.i); add("consent_exempt_reason", "med", r.i, who); }
    else if (c.consentDateMissing) { flag("consent", r.i); add("consent_date", "low", r.i, who); }
    if (c.refused) { flag("consent", r.i); add("consent_refused", "high", r.i, who); }

    /* 4 — 이용 범위 */
    if (!c.hasInfo) { flag("scope", r.i); add("info_missing", "high", r.i, who); }
    if (!c.hasHolder) { flag("scope", r.i); add("holder_missing", "low", r.i, who); }
    if (!c.hasCount) { flag("scope", r.i); add("count_missing", "med", r.i, who); }
    if (c.purposeOut) { flag("scope", r.i); add("purpose_out", "high", r.i, who); }

    /* 5 — 이용 기록 */
    if (!c.hasWhen) { flag("record", r.i); add("when_missing", "high", r.i, who); }
    else if (c.whenFuture) { flag("record", r.i); add("when_future", "med", r.i, { sample: who.sample, value: fmtDate(c.when) }); }
    if (!c.hasTask) { flag("record", r.i); add("task_missing", "high", r.i, who); }
    if (!c.hasSubject) { flag("record", r.i); add("subject_missing", "med", r.i, who); }
    if (!c.hasUser) { flag("record", r.i); add("user_missing", "med", r.i, who); }

    /* 6 — 이상 이용 */
    if (c.night) { flag("vigilance", r.i); add("night_use", "med", r.i, { sample: who.sample, value: `${String(c.hour).padStart(2, "0")}:${String(c.minute).padStart(2, "0")}` }); }
    if (c.weekend) { flag("vigilance", r.i); add("weekend_use", "low", r.i, { sample: who.sample, value: fmtDate(c.when) }); }
    if (c.countHigh) { flag("vigilance", r.i); add("count_high", "high", r.i, { sample: who.sample, value: c.count }); }
    if (hasText(r.subjectRaw) && (subjectSeen.get(norm(r.subjectRaw)) || []).length >= LIMITS.repeatMin) {
      flag("vigilance", r.i);
      add("repeat_subject", "med", r.i, { sample: who.sample, value: r.subjectRaw, n: (subjectSeen.get(norm(r.subjectRaw)) || []).length });
    }

    /* 7 — 보안·보존 */
    if (c.retentionMissing) { flag("security", r.i); add("retention_missing", "med", r.i, who); }
    else if (c.retentionShort) { flag("security", r.i); add("retention_short", "med", r.i, { sample: who.sample, value: c.retention }); }
    if (c.securityMissing) { flag("security", r.i); add("security_missing", "med", r.i, who); }
    if (!c.hasAccess) { flag("security", r.i); add("access_missing", "low", r.i, who); }

    /* 8 — 갱신·점검 */
    if (c.expiryMissing) { flag("renew", r.i); add("expiry_missing", "med", r.i, who); }
    if (c.checkMissing) { flag("renew", r.i); add("check_missing", "med", r.i, who); }
    else if (c.checkStale) { flag("renew", r.i); add("check_stale", "med", r.i, { sample: who.sample, value: fmtDate(c.check) }); }
  }

  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (c.approvalMissing) lost += 6;
    if (c.expired) lost += 7;
    else if (c.expirySoon) lost += 3;
    if (!c.hasOrg) lost += 1;
    if (c.basisMissing) lost += 7;
    else if (c.basisWeak) lost += 3;
    if (c.consentMissing) lost += 7;
    else if (c.exemptNoReason) lost += 3;
    else if (c.consentDateMissing) lost += 1;
    if (c.refused) lost += 4;
    if (!c.hasInfo) lost += 4;
    if (!c.hasHolder) lost += 1;
    if (!c.hasCount) lost += 3;
    if (c.purposeOut) lost += 7;
    if (!c.hasWhen) lost += 5;
    else if (c.whenFuture) lost += 2;
    if (!c.hasTask) lost += 4;
    if (!c.hasSubject) lost += 3;
    if (!c.hasUser) lost += 3;
    if (c.night) lost += 3;
    if (c.weekend) lost += 1;
    if (c.countHigh) lost += 5;
    if (hasText(r.subjectRaw) && (subjectSeen.get(norm(r.subjectRaw)) || []).length >= LIMITS.repeatMin) lost += 2;
    if (c.retentionMissing) lost += 3;
    else if (c.retentionShort) lost += 3;
    if (c.securityMissing) lost += 3;
    if (!c.hasAccess) lost += 1;
    if (c.expiryMissing) lost += 2;
    if (c.checkMissing) lost += 2;
    else if (c.checkStale) lost += 2;

    const rowFlags = {};
    for (const a of AXES) rowFlags[a.key] = flags[a.key].has(r.i);
    rowScore.push({
      i: r.i,
      title: r.taskRaw || r.noRaw || `#${r.i}`,
      info: r.infoRaw,
      consent: c.personal ? (c.consented ? "ok" : c.exempt ? "exempt" : "missing") : "public",
      when: c.when,
      hour: c.hour,
      count: c.count,
      score: Math.max(0, round1(100 - lost)),
      flags: rowFlags,
      cells: {
        no: r.noRaw,
        when: c.when,
        hour: c.hour,
        org: r.orgRaw,
        dept: r.deptRaw,
        task: r.taskRaw,
        info: r.infoRaw,
        basis: r.basisRaw,
        consent: r.consentRaw,
        subject: r.subjectRaw,
        user: r.userRaw,
        count: c.count,
        approval: r.approvalRaw,
        expiry: c.expiry,
        retention: c.retention,
        access: r.accessRaw,
      },
    });
  }

  const rank = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => rank[a.severity] - rank[b.severity] || b.rows.length - a.rows.length);
  const highCount = findings.filter((f) => f.severity === "high").length;
  const medCount = findings.filter((f) => f.severity === "med").length;
  const lowCount = findings.filter((f) => f.severity === "low").length;
  const totalCount = rows.reduce((s, r) => s + Math.max(0, parseNumber(r.countRaw) || 0), 0);
  const worst = rowScore.slice().sort((x, y) => x.score - y.score)[0] || null;
  const stats = {
    rows: rows.length,
    totalCount,
    personal: rowScore.filter((x) => x.consent !== "public").length,
    consentMissing: rowScore.filter((x) => x.consent === "missing").length,
    consentExempt: rowScore.filter((x) => x.consent === "exempt").length,
    night: rowScore.filter((x) => x.cells.hour !== null && c_isNight(x)).length,
    findings: findings.length,
    highCount, medCount, lowCount,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    worst,
    axisRows: Object.fromEntries(AXES.map((a) => [a.key, flags[a.key].size])),
  };
  const blocked = findings.some((f) => f.severity === "high" && ["consent_missing", "consent_refused", "purpose_out", "basis_missing", "approval_missing", "approval_expired"].includes(f.code));
  return {
    ok: true,
    score,
    grade: gradeOf(score),
    band: bandOf(score, blocked),
    blocked,
    axes,
    findings,
    rows: rowScore,
    stats,
    ruleDate: RULE_DATE,
    version: VERSION,
  };
}

function c_isNight(x) {
  const h = x.cells.hour;
  return h !== null && (h >= LIMITS.nightFrom || h < LIMITS.nightTo);
}

export function stageOf(row) {
  const c = classifyRow(row);
  return {
    approval: !c.approvalMissing && !c.expired,
    basis: !c.basisMissing && !c.basisWeak,
    consent: !c.consentMissing && !c.exemptNoReason && !c.refused && !c.consentDateMissing,
    scope: c.hasInfo && c.hasCount && !c.purposeOut,
    record: c.hasWhen && c.hasTask && c.hasSubject && c.hasUser && c.hasCount,
    vigilance: !c.night && !c.weekend && !c.countHigh,
    security: !c.retentionMissing && !c.retentionShort && !c.securityMissing && c.hasAccess,
    renew: !c.expiryMissing && !c.checkMissing && !c.checkStale,
  };
}

export function toCsv(result) {
  const head = ["행", "이용일시", "사무명", "행정정보", "근거법령", "사전동의", "대상자", "이용건수", "승인번호", "보존기간", "판정", "점수"];
  const lines = [head.join(",")];
  const q = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  for (const r of result && result.rows ? result.rows : []) {
    const flagsOn = Object.keys(r.flags).filter((k) => r.flags[k]).join(" ");
    lines.push([
      r.i, r.cells.when === null ? "" : fmtDate(r.cells.when), r.cells.task, r.cells.info, r.cells.basis,
      r.cells.consent, r.cells.subject, r.count === null ? "" : r.count, r.cells.approval,
      r.cells.retention === null ? "" : r.cells.retention, flagsOn, r.score,
    ].map(q).join(","));
  }
  return lines.join("\n") + "\n";
}
