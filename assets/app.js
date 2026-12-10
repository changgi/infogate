/*!
 * app.js — Infogate 화면. 셈은 access.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, STAGES, fmtDate } from "./access.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const pn = (n) => pl(n, "finding", "findings");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (value) => Number(value).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};

const T = {
  ko: {
    ready: (s) => `이용기록 ${NF.format(s.stats.rows)}건 · 조회 ${NF.format(s.stats.totalCount)}건 · 개인정보 ${NF.format(s.stats.personal)}건 · 동의 미비 ${NF.format(s.stats.consentMissing)} · 심야 ${NF.format(s.stats.night)} · 기준일 ${s.ruleDate}`,
    empty: "공동이용 대장을 기다리는 중입니다.",
    noDoc: "판정할 공동이용 대장이 없습니다.",
    badHeader: "머리글에서 이용번호(또는 사무명) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호 만점`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 연간 실태 점검과 다음 승인 갱신입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      approval_missing: { title: (d) => `승인번호가 없는 기록 ${NF.format(d.n)}건`, text: () => `승인번호가 없으면 그 사무가 공동이용 승인을 받았는지 확인할 수 없습니다.` },
      approval_expired: { title: (d) => `승인이 만료된 뒤 이용한 기록 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 만료일 ${d.value} 뒤에 이용했습니다. 승인을 갱신하거나 기록을 확인하세요.` },
      approval_soon: { title: (d) => `60일 안에 만료되는 승인 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.value}에 만료됩니다(${NF.format(d.days)}일 남음). 갱신 신청을 준비하세요.` },
      org_missing: { title: (d) => `이용기관이 비어 있는 기록 ${NF.format(d.n)}건`, text: () => `어느 기관이 꺼냈는지가 없으면 승인 대장과 맞출 수 없습니다.` },
      basis_missing: { title: (d) => `근거 법령이 없는 기록 ${NF.format(d.n)}건`, text: () => `근거가 없으면 목적 범위도 정할 수 없습니다. 시행령 제51조는 근거 법령을 기록으로 남기게 합니다.` },
      basis_weak: { title: (d) => `근거에 조문이 없는 기록 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — “${d.value}”로 적혔습니다. 법령명과 조문(예: 전자정부법 제36조)을 함께 적어 주세요.` },
      consent_missing: { title: (d) => `동의 없이 꺼낸 개인정보 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.info || "개인정보"}인데 동의가 없습니다. 전자정부법 제42조의 예외에 해당하는지 확인하고, 아니면 동의를 받거나 직접 제출로 돌리세요.` },
      consent_exempt_reason: { title: (d) => `동의 불필요인데 사유가 없는 기록 ${NF.format(d.n)}건`, text: () => `불필요로 둔 근거(공시성 정보 등)를 적어야 나중에 설명할 수 있습니다.` },
      consent_date: { title: (d) => `동의일이 비어 있는 기록 ${NF.format(d.n)}건`, text: () => `동의를 받았다면 언제 받았는지가 남아야 합니다.` },
      consent_refused: { title: (d) => `동의를 거부했는데 이용한 기록 ${NF.format(d.n)}건`, text: () => `동의를 거부하면 불이익이 없어야 하고, 본인이 서류를 직접 제출해야 합니다.` },
      info_missing: { title: (d) => `행정정보가 비어 있는 기록 ${NF.format(d.n)}건`, text: () => `무엇을 꺼냈는지가 없으면 시행령 제51조의 기록이 성립하지 않습니다.` },
      holder_missing: { title: (d) => `제공기관이 비어 있는 기록 ${NF.format(d.n)}건`, text: () => `어느 기관이 제공했는지 적어야 승인 사무와 대조할 수 있습니다.` },
      count_missing: { title: (d) => `이용 건수가 없는 기록 ${NF.format(d.n)}건`, text: () => `건수가 없으면 이용 횟수를 셀 수 없습니다.` },
      purpose_out: { title: (d) => `사무 목적 밖 이용 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 목적 외 이용으로 표시된 기록입니다. 개인정보 보호법 제18조가 목적 외 이용을 제한합니다.` },
      when_missing: { title: (d) => `이용일시가 없는 기록 ${NF.format(d.n)}건`, text: () => `언제 꺼냈는지가 없으면 점검도 청구 대응도 어렵습니다.` },
      when_future: { title: (d) => `이용일시가 기준일 뒤인 기록 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.value}로 적혀 있습니다. 입력을 확인하세요.` },
      task_missing: { title: (d) => `사무명이 없는 기록 ${NF.format(d.n)}건`, text: () => `사무명은 시행령 제51조가 첫째로 꼽는 기록 항목입니다.` },
      subject_missing: { title: (d) => `대상자가 비어 있는 기록 ${NF.format(d.n)}건`, text: () => `누구의 정보를 확인했는지가 없으면 이상 이용을 가릴 수 없습니다.` },
      user_missing: { title: (d) => `이용자가 비어 있는 기록 ${NF.format(d.n)}건`, text: () => `누가 조회했는지가 없으면 책임 소재를 찾을 수 없습니다.` },
      night_use: { title: (d) => `심야(22시~06시)에 이용한 기록 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.value} 조회입니다. 업무상 필요했는지 사유를 남기세요.` },
      weekend_use: { title: (d) => `휴일에 이용한 기록 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.value}은 주말입니다. 당직·긴급 처리 사유가 있는지 확인하세요.` },
      count_high: { title: (d) => `한 기록에 50건 넘게 조회한 경우 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)}건입니다. 업무 대량 처리인지, 목적 외 수집인지 확인하세요.` },
      repeat_subject: { title: (d) => `같은 대상자를 반복 조회한 기록 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.value}를 ${NF.format(d.n)}회 조회했습니다. 사무상 필요했는지 확인하세요.` },
      retention_missing: { title: (d) => `보존기간이 없는 기록 ${NF.format(d.n)}건`, text: () => `지침 제36조는 법령·기록관리기준표·합의가 없으면 5년을 기준으로 봅니다.` },
      retention_short: { title: (d) => `보존기간이 5년보다 짧은 기록 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)}년으로 적혔습니다. 더 긴 기간을 정한 근거가 있는지 확인하세요.` },
      security_missing: { title: (d) => `보안조치가 비어 있는 기록 ${NF.format(d.n)}건`, text: () => `암호화·출력물 관리·접근권한 분리 가운데 무엇을 했는지 남기세요.` },
      access_missing: { title: (d) => `접근권한이 비어 있는 기록 ${NF.format(d.n)}건`, text: () => `조회·출력·다운로드 가운데 어느 권한으로 이용했는지 적어 주세요.` },
      expiry_missing: { title: (d) => `승인 만료일이 없는 기록 ${NF.format(d.n)}건`, text: () => `만료일이 없으면 갱신 시점을 알 수 없습니다.` },
      check_missing: { title: (d) => `연간 점검일이 없는 기록 ${NF.format(d.n)}건`, text: () => `연 1회 실태 점검을 한 날짜를 남기세요.` },
      check_stale: { title: (d) => `연간 점검이 1년을 넘긴 기록 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 마지막 점검이 ${d.value}입니다. 올해 점검을 하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 연간 실태 점검과 다음 승인 갱신입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      approval: "승인번호와 유효기간을 채웁니다. 60일 안에 만료되는 승인은 갱신을 신청하고, 만료 뒤 이용은 사유를 남깁니다.",
      basis: "근거 법령에 법령명과 조문을 함께 적습니다. “내부 지침”만으로는 목적 범위를 설명할 수 없습니다.",
      consent: "개인정보는 동의일과 동의 방식을, 불필요로 둔 것은 그 사유를 적습니다. 동의 없는 이용은 멈추고 직접 제출로 돌립니다.",
      scope: "행정정보·제공기관·이용 건수를 채우고, 사무 목적 밖 이용은 즉시 중단합니다.",
      record: "이용일시·사무명·대상자·이용자·건수를 채웁니다. 시행령 제51조의 네 항목이 이 신호의 뼈대입니다.",
      vigilance: "심야·휴일·다량·반복 조회는 업무상 필요를 확인해 사유를 남기고, 필요 없으면 권한을 줄입니다.",
      security: "보존기간 5년, 접근권한, 보안조치를 채웁니다. 출력물과 내려받기 파일의 보관 장소도 적습니다.",
      renew: "승인 만료 60일 전에 갱신을 신청하고, 연 1회 실태 점검일을 남깁니다.",
    },
    report: (r) => [
      `공동이용 기록 ${NF.format(r.stats.rows)}건(조회 ${NF.format(r.stats.totalCount)}건)을 사무 승인, 근거 법령, 사전동의, 이용 범위, 이용 기록, 이상 이용, 보안·보존, 갱신·점검의 여덟 신호에 견주었습니다(기준일 ${r.ruleDate}).`,
      `개인정보를 다룬 기록은 ${NF.format(r.stats.personal)}건이고, 그 가운데 사전동의가 확인된 것은 ${NF.format(r.stats.personal - r.stats.consentMissing)}건, 동의 없이 꺼낸 기록은 ${NF.format(r.stats.consentMissing)}건, 불필요 사유를 적은 기록은 ${NF.format(r.stats.consentExempt)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 기록 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 기록은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다. 판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `심야에 이용한 기록은 ${NF.format(r.stats.night)}건, 승인·갱신이 걸린 기록은 ${NF.format(r.stats.axisRows.approval + r.stats.axisRows.renew)}건, 보안·보존이 걸린 기록은 ${NF.format(r.stats.axisRows.security)}건입니다. 보존기간은 지침 제36조에 따라 5년을 기준으로 삼았습니다.`,
      `이 도구는 대장에 적힌 승인·근거·동의·이용 기록만 셉니다. 공동이용이 적법했는지, 개인정보 침해가 있었는지를 새로 판정하지 않으며, 공동이용센터의 이용 기록과 사전동의서 원본, 개인정보 보호 담당자의 판단이 우선합니다. 이 페이지는 감사나 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}건`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)}건이 여덟 단계를 모두 채움`,
    dueNote: (n) => `${NF.format(n)}건 · 오늘 2026-12-10`,
    dueLegend: "동의는 개인정보에 동의가 있는지(공시성 정보는 “공개”), 건수는 그 기록에 적힌 조회 건수, 만료는 승인 유효기간의 끝입니다. 붉은 칸은 동의가 빠졌거나, 건수가 50건을 넘거나, 승인 만료가 지났거나, 보존기간이 5년에 못 미치는 행입니다.",
    dueEmpty: "기록을 읽지 못했습니다.",
    identNote: (n) => `${NF.format(n)}건`,
    identHint: (n) => (n ? `${NF.format(n)}건을 보여 줍니다. “승인”은 승인번호·유효기간이 걸린 행, “동의”는 동의나 불필요 사유가 빠진 행, “기록”은 이용일시·이용자·대상자가 빈 행, “이상 이용”은 심야·휴일·다량·반복 조회가 있는 행, “보안”은 보존기간·보안조치가 빠진 행입니다.` : "—"),
    band: {
      ready: "꺼낸 이유와 범위를 기록으로 갖춘 대장 — 남은 것은 연간 점검과 갱신",
      partial: "이용은 남았지만 동의·근거·보존이 얇은 대장",
      poor: "아직 공동이용 대장이 아닌 목록 — 승인번호·사무명·근거부터 세우세요",
      blocked: "동의·승인·근거가 비어 있는 기록이 있는 대장 — 그 기록부터 보세요",
    },
    verdict: { approval: "승인 미비", basis: "근거 미비", consent: "동의 미비", scope: "범위 밖", record: "기록 미비", vigilance: "이상 이용", security: "보안 미비", renew: "갱신 미비", clear: "정상" },
    countCell: (n) => (n === null || n === undefined ? "—" : NF.format(n)),
    consentCell: (kind) => (kind === "ok" ? (EN ? "Consent" : "동의") : kind === "exempt" ? (EN ? "Not required" : "불필요") : kind === "missing" ? (EN ? "Missing" : "미동의") : (EN ? "Public" : "공개")),
    dateCell: (ms) => (ms === null || ms === undefined ? "—" : fmtDate(ms)),
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} records · ${NF.format(s.stats.totalCount)} queries · ${NF.format(s.stats.personal)} personal · ${NF.format(s.stats.consentMissing)} without consent · ${NF.format(s.stats.night)} at night · reference ${s.ruleDate}`,
    empty: "Waiting for a shared-data register.",
    noDoc: "No shared-data register to judge.",
    badHeader: "No use-number (or task) column in the header. Put column names on the first line.",
    emptyTable: "The register has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals full`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is the annual review and the next approval renewal.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      approval_missing: { title: (d) => `${NF.format(d.n)} records without an approval number`, text: () => `Without an approval number there is no way to show the task was approved for shared use.` },
      approval_expired: { title: (d) => `${NF.format(d.n)} records used after approval expired`, text: (d) => `“${d.sample || "—"}” — used after ${d.value}. Renew the approval or check the record.` },
      approval_soon: { title: (d) => `${NF.format(d.n)} approvals expiring within 60 days`, text: (d) => `“${d.sample || "—"}” — expires ${d.value} (${NF.format(d.days)} days left). Prepare the renewal.` },
      org_missing: { title: (d) => `${NF.format(d.n)} records without the using agency`, text: () => `Without the agency the record cannot be matched to the approval register.` },
      basis_missing: { title: (d) => `${NF.format(d.n)} records without a legal basis`, text: () => `Without a basis the scope of use cannot be set. Article 51 of the Enforcement Decree requires the basis in the record.` },
      basis_weak: { title: (d) => `${NF.format(d.n)} records whose basis names no article`, text: (d) => `“${d.sample || "—"}” — written as “${d.value}”. Give the statute and the article (for example, Electronic Government Act, Art. 36).` },
      consent_missing: { title: (d) => `${NF.format(d.n)} personal-data uses without consent`, text: (d) => `“${d.sample || "—"}” — ${d.info || "personal data"} with no consent. Check the exceptions in Article 42, or obtain consent or return to direct submission.` },
      consent_exempt_reason: { title: (d) => `${NF.format(d.n)} records exempted without a reason`, text: () => `Record why consent was not required (public information and the like) so it can be explained later.` },
      consent_date: { title: (d) => `${NF.format(d.n)} records without a consent date`, text: () => `If consent was given, the date it was given has to remain.` },
      consent_refused: { title: (d) => `${NF.format(d.n)} records used after consent was refused`, text: () => `A refusal must carry no disadvantage, and the person submits the document directly.` },
      info_missing: { title: (d) => `${NF.format(d.n)} records without the information name`, text: () => `Without knowing what was retrieved, the Article 51 record does not stand.` },
      holder_missing: { title: (d) => `${NF.format(d.n)} records without the providing agency`, text: () => `Record which agency provided it so the approved task can be checked.` },
      count_missing: { title: (d) => `${NF.format(d.n)} records without a query count`, text: () => `Without a count the number of uses cannot be tallied.` },
      purpose_out: { title: (d) => `${NF.format(d.n)} uses outside the task purpose`, text: (d) => `“${d.sample || "—"}” — marked as use outside the purpose. Article 18 of the Personal Information Protection Act limits such use.` },
      when_missing: { title: (d) => `${NF.format(d.n)} records without a use time`, text: () => `Without the time neither a review nor a response to a request is possible.` },
      when_future: { title: (d) => `${NF.format(d.n)} records used after the reference date`, text: (d) => `“${d.sample || "—"}” — dated ${d.value}. Check the entry.` },
      task_missing: { title: (d) => `${NF.format(d.n)} records without a task name`, text: () => `The task name is the first item Article 51 requires.` },
      subject_missing: { title: (d) => `${NF.format(d.n)} records without a data subject`, text: () => `Without knowing whose data was checked, anomalous use cannot be spotted.` },
      user_missing: { title: (d) => `${NF.format(d.n)} records without an operator`, text: () => `Without knowing who queried, responsibility cannot be traced.` },
      night_use: { title: (d) => `${NF.format(d.n)} uses between 22:00 and 06:00`, text: (d) => `“${d.sample || "—"}” — queried at ${d.value}. Record why it was needed.` },
      weekend_use: { title: (d) => `${NF.format(d.n)} uses on a weekend`, text: (d) => `“${d.sample || "—"}” — ${d.value} is a weekend. Check for duty or emergency grounds.` },
      count_high: { title: (d) => `${NF.format(d.n)} records with over 50 queries`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)} queries. Check whether this is batch work or collection beyond the purpose.` },
      repeat_subject: { title: (d) => `${NF.format(d.n)} records repeating one data subject`, text: (d) => `“${d.sample || "—"}” — ${d.value} was queried ${NF.format(d.n)} times. Check whether the task required it.` },
      retention_missing: { title: (d) => `${NF.format(d.n)} records without a retention period`, text: () => `Guideline Article 36 reads 5 years where no statute, schedule or agreement sets a period.` },
      retention_short: { title: (d) => `${NF.format(d.n)} records retained under 5 years`, text: (d) => `“${d.sample || "—"}” — recorded as ${NF.format(d.value)} years. Check whether a longer rule applies.` },
      security_missing: { title: (d) => `${NF.format(d.n)} records without safeguards`, text: () => `Record which was done — encryption, print handling or separated access rights.` },
      access_missing: { title: (d) => `${NF.format(d.n)} records without an access right`, text: () => `Record whether the use was read, print or download.` },
      expiry_missing: { title: (d) => `${NF.format(d.n)} records without an approval expiry`, text: () => `Without an expiry the renewal point cannot be known.` },
      check_missing: { title: (d) => `${NF.format(d.n)} records without an annual review date`, text: () => `Record the date of the yearly review.` },
      check_stale: { title: (d) => `${NF.format(d.n)} records reviewed over a year ago`, text: (d) => `“${d.sample || "—"}” — last reviewed ${d.value}. Review it this year.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points were lost. What remains is the annual review and the next approval renewal.",
    fixNote: (n) => `${pn(n)} to check`,
    next: {
      approval: "Fill the approval number and validity. Renew approvals expiring within 60 days and record why any use after expiry happened.",
      basis: "Give the statute and the article together. “Internal guideline” alone cannot explain the scope of use.",
      consent: "Record the consent date and method for personal data, and the reason where consent is not required. Stop uses without consent and return them to direct submission.",
      scope: "Fill the information, providing agency and query count, and stop any use outside the task purpose.",
      record: "Fill the time, task, subject, operator and count. The four items of Article 51 are the backbone of this signal.",
      vigilance: "Confirm why night, weekend, high-volume or repeated queries were needed, record it, and reduce access where they were not.",
      security: "Fill the 5-year retention, access right and safeguards. Note where printouts and downloads are kept.",
      renew: "Apply for renewal 60 days before expiry and record the annual review date.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} shared-data records (${NF.format(r.stats.totalCount)} queries) were set against eight signals — task approval, legal basis, prior consent, scope, use record, anomalous use, security and retention, and renewal and review (reference ${r.ruleDate}).`,
      `Personal data appears in ${NF.format(r.stats.personal)} records, of which ${NF.format(r.stats.personal - r.stats.consentMissing)} show consent, ${NF.format(r.stats.consentMissing)} were used without consent and ${NF.format(r.stats.consentExempt)} record why consent was not required.`,
      `There are ${pn(r.stats.findings)} (high ${NF.format(r.stats.highCount)}, medium ${NF.format(r.stats.medCount)}, low ${NF.format(r.stats.lowCount)}); the average record scores ${d1(r.stats.avgRow)} and the weakest is ${r.stats.worst ? `row ${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}. The register scores ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `Night use appears in ${NF.format(r.stats.night)} records; approval or renewal is flagged on ${NF.format(r.stats.axisRows.approval + r.stats.axisRows.renew)} and security or retention on ${NF.format(r.stats.axisRows.security)}. Retention is read against 5 years under Guideline Article 36.`,
      `This tool counts only what the register records. It does not decide whether a use was lawful or whether personal data was breached; the shared-data centre's log, the original consent form and the privacy officer come first. This page is not an audit or an evaluation.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "This file is over 2MB. Paste only the part you need.",
    fileOk: (n) => `${NF.format(n)} rows read.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} records`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)} with all eight stages`,
    dueNote: (n) => `${NF.format(n)} records · today 2026-12-10`,
    dueLegend: "Consent shows whether personal data carries consent (“Public” for public information); the count is the queries in that record; expiry is the end of the approval. Red cells are missing consent, over 50 queries, an expired approval, or retention under 5 years.",
    dueEmpty: "No records were read.",
    identNote: (n) => `${NF.format(n)} records`,
    identHint: (n) => (n ? `Showing ${NF.format(n)} records. “Approval” is a missing number or validity, “Consent” a missing consent or exemption, “Record” a missing time, operator or subject, “Anomalous” a night, weekend, high-volume or repeated query, “Security” a missing retention or safeguard.` : "—"),
    band: {
      ready: "A register that records why and how far — what remains is the annual review and renewal",
      partial: "Use is recorded but consent, basis and retention are thin",
      poor: "Not yet a shared-data register — start with approval, task and basis",
      blocked: "Some records lack consent, approval or a basis — start with those",
    },
    verdict: { approval: "Approval", basis: "Basis", consent: "Consent", scope: "Scope", record: "Record", vigilance: "Anomalous", security: "Security", renew: "Renewal", clear: "Clear" },
    countCell: (n) => (n === null || n === undefined ? "—" : NF.format(n)),
    consentCell: (kind) => (kind === "ok" ? "Consent" : kind === "exempt" ? "Not required" : kind === "missing" ? "Missing" : "Public"),
    dateCell: (ms) => (ms === null || ms === undefined ? "—" : fmtDate(ms)),
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-count", "#k-personal", "#k-missing", "#k-night"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#stage-grid", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#due-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#stage-note").textContent = "—";
  $("#due-note").textContent = "—";
  $("#due-legend").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max - 0.05).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderDue(r);
  renderStages(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max - 0.05 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rows) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title} — ${row.score}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-count").textContent = NF.format(r.stats.totalCount);
  $("#k-personal").textContent = t.countCell(r.stats.personal);
  $("#k-missing").textContent = t.countCell(r.stats.consentMissing);
  $("#k-night").textContent = t.countCell(r.stats.night);
}

function renderDue(r) {
  const tb = $("#due-table tbody");
  tb.innerHTML = "";
  $("#due-note").textContent = r.rows.length ? t.dueNote(r.rows.length) : t.dueEmpty;
  $("#due-legend").textContent = t.dueLegend;
  for (const row of r.rows) {
    const tr = document.createElement("tr");
    const off = row.flags.consent || row.flags.vigilance || row.flags.approval || row.flags.security;
    if (off) tr.dataset.k = "over";
    const cells = [
      [clip(row.title, 22), ""],
      [clip(row.info, 18), row.flags.scope ? "over" : ""],
      [t.consentCell(row.consent), row.flags.consent ? "over" : ""],
      [t.countCell(row.count), row.flags.vigilance ? "over" : ""],
      [t.dateCell(row.cells.expiry), row.flags.approval ? "over" : ""],
      [row.cells.retention === null || row.cells.retention === undefined ? "—" : `${NF.format(row.cells.retention)}${EN ? " yr" : "년"}`, row.flags.security ? "over" : ""],
    ];
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls === "over") td.dataset.k = "over";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function verdictOf(row) {
  for (const a of AXES) if (row.flags[a.key]) return a.key;
  return "clear";
}

function renderStages(r) {
  const box = $("#stage-grid");
  box.innerHTML = "";

  const head = document.createElement("div");
  head.className = "qhead";
  const h0 = document.createElement("span");
  h0.textContent = EN ? "Task" : "사무";
  head.appendChild(h0);
  for (const st of STAGES) {
    const s = document.createElement("span");
    s.textContent = EN ? st.en : st.ko;
    head.appendChild(s);
  }
  const hVal = document.createElement("span");
  hVal.textContent = EN ? "Verdict" : "판정";
  head.appendChild(hVal);
  box.appendChild(head);

  let full = 0;
  for (const row of r.rows) {
    const filled = AXES.filter((a) => !row.flags[a.key]).length;
    if (filled === 8) full++;
    const verdict = verdictOf(row);
    const el = document.createElement("div");
    el.className = "qrow";
    el.dataset.k = filled === 8 ? "ok" : "short";
    el.title = `${row.title} — ${t.verdict[verdict] || verdict}`;
    const name = document.createElement("span");
    name.className = "qrow__name";
    name.textContent = clip(row.title, 20);
    el.appendChild(name);
    for (const stage of STAGES) {
      const cell = document.createElement("span");
      cell.className = "cell";
      const bad = row.flags[stage.key];
      cell.dataset.k = bad ? "late" : "stage";
      cell.dataset.on = bad ? "0" : "1";
      cell.style.margin = "0 auto";
      el.appendChild(cell);
    }
    const val = document.createElement("span");
    val.className = "qrow__val";
    val.textContent = t.verdict[verdict] || verdict;
    el.appendChild(val);
    box.appendChild(el);
  }
  $("#stage-note").textContent = t.stageNote(full);
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : row.flags[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = EN ? "No record matches this filter." : "조건에 맞는 기록이 없습니다.";
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = verdictOf(row);
    const cells = [
      [clip(row.title, 24), ""],
      [clip(row.info, 20), row.flags.scope ? "bad" : ""],
      [t.consentCell(row.consent), row.flags.consent ? "bad" : ""],
      [t.countCell(row.count), row.flags.vigilance ? "bad" : ""],
      [t.dateCell(row.cells.expiry), row.flags.approval ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function findingsJson(r) {
  return JSON.stringify({
    tool: "infogate",
    version: r.version,
    ruleDate: r.ruleDate,
    score: r.score,
    grade: r.grade,
    band: r.band,
    stats: r.stats,
    axes: r.axes,
    findings: r.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows, ...findingText(f) })),
  }, null, 2);
}

function findingsMd(r) {
  const lines = [
    "# Infogate — 행정정보 공동이용 대장 판정",
    "",
    `- 기준일: ${r.ruleDate}`,
    `- 판정: ${r.score.toFixed(1)} / 100 (${r.grade})`,
    `- 이용기록: ${r.stats.rows}건 · 조회 ${r.stats.totalCount}건 · 개인정보 ${r.stats.personal}건 · 동의 미비 ${r.stats.consentMissing}건`,
    "",
    "## 여덟 신호",
    ...AXES.map((s) => `- ${s.ko}: ${r.axes[s.key]} / ${s.max}`),
    "",
    "## 발견한 것",
    ...r.findings.map((f) => {
      const { title, text } = findingText(f);
      return `- **${t.sev[f.severity]}** ${title} — ${text}`;
    }),
    "",
    "> 대장에 적힌 승인·근거·동의·이용 기록만 셉니다. 공동이용센터 기록과 개인정보 보호 담당자의 판단이 우선입니다.",
    "",
  ];
  return lines.join("\n");
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    $("#input-status").textContent = t.empty;
    renderEmpty();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { $("#input-status").textContent = t.fileBig; return; }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      run();
      $("#input-status").textContent = t.fileOk(state && state.ok ? state.stats.rows : 0);
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  for (const b of $$(".seg")) {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      for (const x of $$(".seg")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
      if (state && state.ok) renderFindings(state);
    });
  }
  for (const b of $$(".seg2")) {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      for (const x of $$(".seg2")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
      if (state && state.ok) renderIdentTable(state);
    });
  }

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("infogate-report.txt", t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n") + "\n", "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("infogate-report.json", findingsJson(state) + "\n", "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("infogate-report.md", findingsMd(state), "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("infogate-records.csv", "\ufeff" + toCsv(state), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
