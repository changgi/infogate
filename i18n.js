/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Infogate — 꺼내 본 이유가, 남아 있는가": "Infogate — the reason you retrieved it, still on record",
"공동이용 대장 넣기로 바로 가기": "Skip to the shared-data register",
"Infogate 홈": "Infogate home",
"행정정보 공동이용 대장": "Shared administrative data register",
"주요 섹션": "Main sections",
"공동이용 대장": "Shared-data register",
"판정": "Verdict",
"사무별": "By task",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"꺼내 본 이유가,": "The reason you retrieved it,",
"남아 있는가": "still on record",
"행정정보 공동이용은 승인된 사무에서, 법령에 적힌 범위 안에서만 이뤄집니다. 개인정보인 정보는 정보주체의 사전동의를 받고, 공시성 정보처럼 누구나 발급받을 수 있는 정보만 예외입니다. 이용할 때마다 사무명·행정정보 명칭·이용 횟수·근거 법령이 기록에 남아야 하고, 그 기록은 최소 5년을 지켜야 합니다. 이 도구는 기관의 공동이용 대장을 여덟 신호에 견주어, 승인번호가 비어 있는 기록, 근거 조문이 없는 이용, 동의 없이 꺼낸 개인정보, 심야·휴일·다량 조회, 보존기간이 짧은 기록을 행 번호로 먼저 짚습니다. 대장은 저장되지도 전송되지도 않습니다.": "Shared use of administrative information happens only within an approved task and within the scope the statute sets. Personal data needs the data subject's prior consent; only public information that anyone may obtain by certificate is exempt. Each use must leave the task, the information name, the number of uses and the legal basis in the record, and that record must be kept for at least five years. This tool sets an institution's shared-data register against eight signals and points, row by row, to a record with no approval number, a use with no article behind it, personal data retrieved without consent, night, weekend or bulk queries, and a record kept too briefly. The register is neither stored nor sent.",
"바로 판정하기": "Judge the sample",
"내 공동이용 대장 넣기": "Add my own register",
"판정 기준": "How it judges",
"표본 이용기록": "sample records",
"판정 신호": "signals",
"대장 항목": "register fields",
"전송": "sent",
"표본 공동이용 대장 판정 요약": "Sample shared-data register verdict summary",
"표본 · 가상 공동이용 대장 14건": "Sample · 14 fictional records",
"14행 · 22열": "14 rows · 22 fields",
"지적 15건": "15 findings",
"사무별 판정 분포 — 정상 1 · 승인·근거 4 · 동의·범위 2 · 기록·보안 7": "Verdict mix by task — clear 1 · approval or basis 4 · consent or scope 2 · record or security 7",
"정상 1": "Clear 1",
"승인·근거 4": "Approval or basis 4",
"동의·범위 2": "Consent or scope 2",
"기록·보안 7": "Record or security 7",
"사무": "Task",
"어긋난 자리": "Where it fails",
"지방세 감면 확인": "Local tax reduction check",
"동의": "Consent",
"개인정보인데 사전동의가 없음": "Personal data with no prior consent",
"국민연금 가입 확인": "National pension membership check",
"승인": "Approval",
"승인이 만료된 뒤 이용": "Used after the approval expired",
"주민등록 등본 확인": "Resident registration copy check",
"범위": "Scope",
"사무 목적 밖 이용 표시": "Marked as use outside the task purpose",
"동의 미비 1건": "Consent missing 1",
"승인 만료 2건": "Approval expired 2",
"심야·휴일 2건": "Night or weekend 2",
"01 — 공동이용 대장": "01 — Shared-data register",
"이용 한 건에 한 줄이면 됩니다": "One row per use is enough",
"머리글 한 줄과 이용 기록당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 이용일시·사무명·행정정보·근거법령·사전동의·대상자·이용자·건수·승인번호·승인만료일·보존기간을 적어 주세요. 개인정보인 정보는 동의일을, 공시성 정보처럼 동의가 필요 없으면 불필요와 그 사유를 적습니다. 심야·휴일 조회도 그대로 남겨야 점검이 됩니다. 판정 기준일은 2026-12-10입니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per use. Commas and tabs both work, and a table copied from a spreadsheet pastes in. Record the time, task, information, legal basis, prior consent, data subject, operator, query count, approval number, approval expiry and retention. For personal data give the consent date; for public information where consent is not required, write “not required” and why. Night and weekend queries belong on the register too, or the review cannot see them. The reference date is 2026-12-10. The register is read inside the browser only.",
"대장 파일 고르기": "Choose a register file",
"표본 — 어긋난 대장": "Sample — a register that fails",
"표본 — 요건을 갖춘 대장": "Sample — a register that meets the conditions",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 이용번호, 이용일시, 이용기관, 부서, 사무명, 행정정보, 제공기관, 근거법령, 사전동의, 동의일, 동의예외사유, 대상자, 이용자, 이용건수, 승인번호, 승인만료일, 보존기간, 접근권한, 보안조치, 목적외이용, 점검일, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — use no, used at, using agency, department, task, administrative information, providing agency, legal basis, prior consent, consent date, consent exception, data subject, operator, queries, approval no, approval expires, retention years, access right, safeguards, use outside purpose, reviewed on, note. Slightly different column names are recognised, and missing columns are skipped.",
"02 — 판정": "02 — Verdict",
"이 대장은 꺼낸 이유를 설명하는가": "Does this register explain why the data was retrieved?",
"여덟 신호는 각각 다른 자리를 봅니다. 사무 승인은 승인번호가 있고 이용일이 승인 유효기간 안인가, 근거 법령은 법령명과 조문이 적혔는가, 사전동의는 개인정보에 동의나 불필요 사유가 있는가, 이용 범위는 행정정보·건수·목적이 사무 안에 있는가, 이용 기록은 시행령 제51조의 네 항목과 이용자·대상자가 있는가, 이상 이용은 심야·휴일·다량·동일 대상 반복이 있는가, 보안·보존은 보존기간 5년과 보안조치·접근권한이 있는가, 갱신·점검은 승인 만료 60일 전 예고와 연간 점검이 있는가입니다. 각 신호는 그 신호에 걸린 기록의 비율만큼 점수를 잃습니다.": "Each of the eight signals looks somewhere else. Task approval: is there an approval number, and is the use inside its validity? Legal basis: are the statute and article named? Prior consent: does personal data carry consent or a reason it is not required? Scope: do the information, count and purpose stay inside the task? Use record: are the four items of Article 51 present, with the operator and data subject? Anomalous use: any night, weekend, bulk or repeated queries? Security and retention: five years, safeguards and an access right? Renewal and review: a renewal notice 60 days before expiry and an annual review? Each signal loses the share of records it touches.",
"대장 점수": "Register score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 사무별": "03 — By task",
"어느 기록부터 확인할까": "Which record to check first",
"막대 하나가 이용 기록 하나이고, 길이는 그 행에 승인·근거·동의·범위·기록·이상 이용·보안·갱신이 얼마나 붙었는지입니다. 그 아래 표가 이 도구의 중심입니다 — 사무와 행정정보, 동의 상태, 조회 건수, 승인 만료일, 보존기간을 나란히 놓고 확인이 필요한 칸을 붉게 표시합니다. 마지막 단계 판은 기록마다 여덟 단계를 놓고 대장에 남은 단계를 채웁니다.": "One bar is one record, and its length is how much of the approval, basis, consent, scope, record, anomalous use, security and renewal attached to that row. The table below is the heart of the tool — task and information, consent state, query count, approval expiry and retention side by side, with the cells that need checking marked in red. The final stage board lays out the eight stages per record and fills the ones the register holds.",
"사무별 완성도": "Completeness by task",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "below 75",
"이용기록": "Records",
"조회 건수": "Queries",
"개인정보": "Personal data",
"동의 미비": "Without consent",
"심야": "At night",
"사무별 행정정보·동의·건수·보존": "Information, consent, count and retention by task",
"행정정보": "Information",
"건수": "Queries",
"만료": "Expiry",
"보존": "Retention",
"단계 판 — 승인에서 갱신까지": "Stage board — from approval to renewal",
"요건 충족": "Met",
"빠졌거나 어긋남": "Missing or broken",
"확인 필요": "Needs checking",
"사무·행정정보·동의·판정": "Task, information, consent and verdict",
"문제 유형 필터": "Problem filter",
"기록": "Record",
"이상 이용": "Anomalous use",
"보안": "Security",
"승인만료": "Approval expiry",
"04 — 할 일": "04 — To do",
"이번 주에 볼 세 가지": "Three things to look at this week",
"점수를 가장 많이 잃은 신호부터 정합니다. 승인번호가 비어 있으면 공동이용 사무 등록에서 승인번호를 확인하고, 근거가 “내부 지침”으로만 적혔으면 근거 법령의 조문을 찾습니다. 동의 없이 꺼낸 개인정보는 그 자리에서 멈추고 정보주체의 동의를 받거나 직접 제출로 돌립니다. 심야·휴일·다량 조회는 업무상 필요했는지 담당자에게 확인해 사유를 남기고, 보존기간 5년과 연간 점검일을 채웁니다.": "The signals that lost the most points come first. If an approval number is missing, find it in the shared-use task registration; if the basis reads only as an internal guideline, find the article in the statute. Personal data retrieved without consent stops there and goes back to consent or direct submission. Night, weekend and bulk queries are checked with the operator and the reason recorded, and the five-year retention and annual review date are filled in.",
"확인 목록": "Checklist",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Numbers with their conditions",
"몇 건 가운데 몇 건인지, 어떤 기준일과 5년 보존 기준으로 셈했는지를 함께 적습니다. 이 보고서는 공동이용이 적법했는지, 개인정보 침해가 있었는지를 새로 판정하지 않고, 연간 점검이나 자체 점검 전에 다시 볼 자리를 정리할 뿐입니다.": "State how many out of how many, and which reference date and five-year retention were used. This report does not decide whether a use was lawful or whether personal data was breached; it arranges what to look at again before the annual or self-inspection.",
"문장 복사": "Copy sentences",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"승인된 사무에서만 꺼낸다": "Only an approved task may retrieve data",
"「전자정부법」 제36조는 행정정보의 공동이용을 이용기관의 요청과 제공기관의 승인, 목적 범위 안의 이용으로 정합니다. 「행정정보 공동이용 지침」 제9조·제10조는 신청과 심사를, 제12조는 승인된 사무의 등록(사무명·행정정보·보유기관·이용기관·근거·보존기간)을 정합니다. 그래서 대장의 모든 기록에는 승인번호가 있고, 이용일이 승인 유효기간 안이어야 합니다. 이 도구는 승인번호가 없거나 만료된 뒤의 이용, 60일 안에 만료되는 승인을 짚습니다.": "Article 36 of the Electronic Government Act sets shared use of administrative information as a request by the using agency, an approval by the providing agency, and use inside the stated purpose. Articles 9 and 10 of the Shared Use Guideline govern the application and review, and Article 12 the registration of an approved task (task name, information, holding agency, using agency, basis and retention). So every record needs an approval number and a use date inside its validity. This tool flags a missing number, a use after expiry, and an approval expiring within 60 days.",
"개인정보는 사전동의, 공시성 정보는 예외": "Personal data needs prior consent; public information is exempt",
"「전자정부법」 제42조는 개인정보인 행정정보를 공동이용할 때 정보주체의 사전동의를 받도록 하고, 같은 조 제2항과 시행령 제49조제2항이 예외를 정합니다. 지침 제28조는 동의 서식(별지 제8호서식)을, 공시성 행정정보(법인·부동산 등기, 토지대장, 건축물대장, 토지이용계획, 공시지가 등)를 예외로 둡니다. 동의하지 않아도 불이익이 없고, 동의하지 않으면 본인이 서류를 직접 제출합니다. 이 도구는 개인정보에 동의나 불필요 사유가 있는지, 동의일이 남았는지를 봅니다.": "Article 42 of the Electronic Government Act requires the data subject's prior consent for personal data used through shared access, with the exceptions in Article 42(2) and Article 49(2) of the Enforcement Decree. Article 28 of the guideline sets the consent form (Annex 8) and lists public information — corporate and real-estate registers, land register, building register, land use plan, officially assessed land price — as exempt. A refusal brings no disadvantage, and the person then submits the document directly. This tool checks for consent or a reason it is not required, and for the consent date.",
"기록 네 항목과 5년 보존": "Four items in the record, and five years of retention",
"「전자정부법 시행령」 제51조는 이용기관별로 ① 사무의 명칭 ② 공동이용한 행정정보의 명칭 ③ 정보별 이용 횟수 ④ 사무를 수행할 근거 법령을 유지·관리하도록 합니다. 지침 제36조는 그 기록의 보존기간을 법령 규정 → 「공공기록물 관리에 관한 법률 시행령」 별표 1 → 기관 합의 → 그 밖에는 5년으로 정합니다. 이 도구는 네 항목과 이용자·대상자를 기록 신호로, 5년 보존과 접근권한·보안조치를 보안 신호로 셉니다. 심야(22시~06시)·휴일·50건 이상·같은 대상 3회 이상은 확인이 필요한 이상 이용으로 표시합니다.": "Article 51 of the Enforcement Decree requires each using agency to keep, per task, (1) the task name, (2) the information used, (3) the number of uses per item of information, and (4) the legal basis for the task. Article 36 of the guideline sets retention as the period in the statute, then the schedule in the Enforcement Decree of the Public Records Management Act, then an agreed period, and otherwise five years. This tool reads the four items, operator and data subject as the record signal, and five-year retention, safeguards and access right as the security signal. Night (22:00–06:00), weekend, over 50 queries and the same subject three times or more are marked as anomalous use to check.",
"낮은 점수는 “이 대장으로는 꺼낸 이유와 범위가 확인되지 않는다”는 뜻입니다. 공동이용이 적법했는지, 개인정보 침해가 있었는지를 새로 판정하는 것이 아니며, 개인정보 보호 담당자와 기관의 판단이 우선입니다. 공동이용센터의 이용 기록과 사전동의서 원본이 대장보다 앞섭니다. 이 페이지는 감사나 평가가 아닙니다.": "A low score means this register does not establish why the data was retrieved or how far the use went. It does not decide whether a use was lawful or whether personal data was breached; the privacy officer and the institution come first. The shared-data centre's log and the original consent form outrank the register. This page is not an audit or an evaluation.",
"행정정보 공동이용 대장의 승인·근거·동의·범위·기록·이상 이용·보안·보존·갱신을 여덟 신호와 견주어, 확인이 필요한 기록과 지난 기한을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that sets a shared administrative data register — approval, basis, consent, scope, record, anomalous use, security, retention and renewal — against eight signals, and points row by row to the records and deadlines that need checking. It neither stores the register nor sends it anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "User guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Changgi · MIT License · no personal data processed",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· no CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Infogate — the reason you retrieved it, still on record";
  var META_EN = {"og:locale": "en_US", "og:title": "The reason you retrieved it, still on record", "og:description": "Approved task, article, prior consent, use record, five-year retention. A shared-data register judged by eight signals.", "twitter:title": "Infogate — the reason you retrieved it, still on record", "twitter:description": "Task, information, use count and legal basis, with consent and retention, judged from one register.", "og:image:alt": "Infogate screen — eight signals on a public shared-data register"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
