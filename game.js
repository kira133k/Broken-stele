{
'use strict';
const app = document.getElementById('app'), $ = (s, r) => (r || app).querySelector(s), $$ = (s, r) => [...(r || app).querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/* 目前的課程。換課程時由 useCourse 設定 */
let C = null, KEY = '', LEVELS = [], CHAPTERS = [], TAGS = {}, EPILOGUE = [], byId = {}, RANK = [], sandbox = null;
const setCourse = c => { C = c; KEY = c.id === 'c-basic' ? 'c-inscriber-v1' : 'inscriber-' + c.id; LEVELS = c.levels; CHAPTERS = c.chapters; TAGS = Object.assign({}, JUDGE.TAGS, c.tags); EPILOGUE = c.epilogue || []; byId = Object.fromEntries(LEVELS.map(l => [l.id, l]));
  const m = LEVELS.length * 3, nm = c.ranks || ['學徒', '見習銘文師', '初階銘文師', '中階銘文師', '銘文師', '大銘文師']; RANK = nm.map((x, i) => [Math.round(m * [0, .12, .32, .56, .8, 1][i]), x]); };
const chOf = l => CHAPTERS.find(c => c.id === l.ch) || CHAPTERS[0], look = c => (c && c.look) || 1;
const blank = () => ({ id: '', name: '', plan: null, now: '', day: today(), lv: {}, draft: {}, src: {}, sent: '', sentAt: '' });
function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
let S = blank(), R = null, quizPick = null, sayT;
const load = () => { S = blank(); try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.lv && x.id !== 'TEACHER') { delete x.unlock; S = Object.assign(blank(), x); } } catch (_) {} };
const save = () => { if (sandbox) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
const say = t => { const e = document.getElementById('say'); e.textContent = t; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), 2600); };
const rec = id => S.lv[id] || (S.lv[id] = { a: 0, h: 0, t: 0, s: 0, u: -1, p: 0, m: {} });
const done = id => !!(S.lv[id] && S.lv[id].s);
/* 每週進度：老師在試算表設定，[[開始日期, 開放到哪一關], …]。null 是還沒問到，false 是沒有設定。
   日期用後台的，不看學生電腦的時鐘；後台也不收還沒開放的關卡成績 */
const covers = (to, id) => { const a = /^(\d+)-(\d+)$/.exec(id), b = String(to).split('-').map(Number); return !a || +a[1] < b[0] || (+a[1] === b[0] && (b.length < 2 || +a[2] <= b[1])); };
const opening = (plan, now, l) => { if (!Array.isArray(plan)) return ''; const d = plan.filter(p => covers(p[1], l.id)).map(p => p[0]).sort()[0]; return !d ? 'later' : d <= now ? '' : d; };
const shut = l => opening(S.plan, S.now, l);      // 開放中是空字串，否則是開放日期
const md = d => d === 'later' ? '之後' : ' ' + d.split('-').slice(1).map(Number).join('/') + ' ';
const weekly = (plan, now) => { const o = LEVELS.map(l => opening(plan, now, l)), date = [...new Set(o)].filter(d => d && d !== 'later').sort()[0]; return { all: !o.some(Boolean), upto: LEVELS[o.lastIndexOf('')], date, then: LEVELS[o.lastIndexOf(date)] }; };
const open = i => !shut(LEVELS[i]) && (i === 0 || done(LEVELS[i - 1].id));
const stars = () => LEVELS.reduce((n, l) => n + (S.lv[l.id] ? S.lv[l.id].s : 0), 0);
const rank = n => RANK.filter(r => n >= r[0]).pop();

/* ---------- 存進試算表的進度格式，Code.gs 用同一種 ---------- */
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36); };
const enc = o => { const j = JSON.stringify([2, C.id, o.id, o.day, Object.entries(o.lv).filter(([k, v]) => Object.hasOwn(byId, k) && (v.a || v.s || v.t || v.h)).map(([k, v]) => [k, v.a, v.h, v.t, v.s, v.u, v.p, v.m].concat(v.d ? [v.n || 0, v.d] : []))]);      // 最後兩個是複習紀錄：連續答穩幾次、最後一次複習是哪一天
  const b = btoa(String.fromCharCode(...new TextEncoder().encode(j))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''); return 'C2.' + b + '.' + hash(b); };
const dec = c => {
  try {
    const [v, b, h] = c.split('.'); if (v !== 'C2' || hash(b) !== h) return null;
    const j = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0))));
    const num = x => Number.isFinite(+x) ? +x : 0, o = { course: String(j[1]).slice(0, 30), id: String(j[2]).slice(0, 12), day: String(j[3]).slice(0, 10), lv: {} };
    if (o.course !== C.id) return null;
    j[4].forEach(r => { if (Object.hasOwn(byId, r[0])) { const m = {}; Object.entries(r[7] || {}).forEach(([k, n]) => { if (Object.hasOwn(TAGS, k)) m[k] = num(n); }); o.lv[r[0]] = { a: num(r[1]), h: num(r[2]), t: num(r[3]), s: Math.min(3, Math.max(0, num(r[4]) | 0)), u: num(r[5]), p: num(r[6]), m }; if (num(r[9]) > 0) Object.assign(o.lv[r[0]], { n: num(r[8]), d: num(r[9]) }); } });
    return o;
  } catch (_) { return null; }
};
const copy = async (t, ta) => { try { await navigator.clipboard.writeText(t); say('已複製'); } catch (_) { if (ta) { ta.focus(); ta.select(); } say('請按 Ctrl+C 複製'); } };

/* ---------- 自動儲存 ----------
   每過一關立刻存，回地圖、離開網頁和每玩 3 分鐘也會存。連不上時先留在這台電腦，之後自動補存 */
const URLS = CONFIG.submitUrl || '', online = () => /^https:\/\/script\.google\.com\/|^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(URLS);
const dirty = () => online() && S.id && (hash(enc(S)) !== S.sent || (S.nameNew && !oldBack) || (!noSrc && Object.keys(S.src).length > 0));
/* 親手刻題交給師父的程式，跟著下一次存檔送給老師：過關前留最近一份，過關那份之後不再換。
   noSrc 代表後台現在收不下（還是舊版），先留在這台電腦，下次打開網頁再試 */
let noSrc = false;
const keepSrc = (id, ok) => { if (counted() && online()) { S.src[id] = [ok, R.src.replace(/\r/g, '').replace(/[\x00-\x08\x0b-\x1f]/g, ' ').slice(0, 6000)]; save(); } };
/* 一次要送出的內容。後台一次最多收 45000 字，裝不下的程式留到下一次 */
const parcel = (code, name) => {
  const b = { v: 1, course: C.id, id: S.id, code, name }, a = []; if (noSrc) return b;
  for (const [k, x] of Object.entries(S.src)) { b.src = a; a.push([k, x[0], x[1]]); if (new TextEncoder().encode(JSON.stringify(b)).length > 44000) { a.pop(); if (a.length) break; delete S.src[k]; } }
  if (!a.length) delete b.src; return b;
};
const gotSrc = (r, a) => { if (!a) return; if (!r.src) { noSrc = true; return; } a.forEach(([k, ok, c]) => { const x = S.src[k]; if (x && x[0] === ok && x[1] === c) delete S.src[k]; }); if (Object.keys(S.src).length) again = true; };
/* 學生自己取的名字，存在老師的試算表，換電腦也看得到。nameNew 代表還沒送到 */
let oldBack = false, asked = '';
const cleanName = s => Array.from(String(s).normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Zl}\p{Zp}]/gu, ' ').replace(/\s+/g, ' ').replace(/^[=+@\-\s]+/, '')).slice(0, 12).join('').trim();
const gotName = (r, sent) => { if (typeof r.name !== 'string') { if (sent) oldBack = true; } else if (!S.nameNew || S.name === sent) { S.name = r.name; S.nameNew = 0; } };
let planAt = 0;
const gotPlan = r => { S.plan = Array.isArray(r.plan) ? r.plan : false; S.now = String(r.now || ''); planAt = Date.now(); };
/* 進度或名字變了，而且正停在地圖上，就重畫 */
const view = () => S.name + LEVELS.map(shut).join(), redraw = was => { if (was !== view() && $('#out')) map(); };
async function checkPlan() {
  if (!online() || sandbox || !S.id || S.err === 'unknown' || Date.now() - planAt < 3e5) return; planAt = Date.now(); const who = S.id, cid = C.id;
  try { const r = await post({ v: 1, course: cid, id: who, code: '' }); if (!r.ok || S.id !== who || C.id !== cid) return; const was = view(); gotPlan(r); gotName(r); save(); redraw(was); } catch (_) {}
}
const better = (a, b) => { if (!a || !b) return a || b; const x = a.s !== b.s ? (a.s > b.s ? a : b) : a.t >= b.t ? a : b, day = v => (v.d || 0) * 10 + (v.n || 0), y = day(a) >= day(b) ? a : b; return y === x || !y.d ? x : Object.assign({}, x, { n: y.n, d: y.d }); };      // 複習紀錄以最近一次為準
let busy = false, again = false, fails = 0, timer = 0;
const post = async body => { const c = new AbortController(), k = setTimeout(() => c.abort(), 20000); try { return await (await fetch(URLS, { method: 'POST', body: JSON.stringify(body), signal: c.signal })).json(); } finally { clearTimeout(k); } };
async function sync() {
  if (busy) { again = true; return showSync(); }
  if (sandbox || !dirty()) return showSync();
  busy = true; again = false; const bad = fails; showSync(); const who = S.id, cid = C.id, code = enc(S), h = hash(code), name = S.nameNew ? S.name : undefined, body = parcel(code, name); let was = '';
  try { const r = await post(body); if (S.id === who && C.id === cid) { if (r.ok) { was = view(); gotName(r, name); gotPlan(r); gotSrc(r, body.src); S.sent = h; S.sentAt = new Date().toTimeString().slice(0, 5); S.err = ''; fails = 0; } else { S.err = r.error || 'bad'; fails++; } save(); } }
  catch (_) { fails++; }
  busy = false; showSync(); if (was) redraw(was); if (S.err === 'unknown') return; if (fails > bad) soon(Math.min(300, 15 * 2 ** Math.min(fails, 4))); else if (again) sync();
}
const soon = sec => { if (!online() || sandbox) return; clearTimeout(timer); timer = setTimeout(sync, sec * 1000 * (.8 + Math.random() * .4)); };
const syncText = () => sandbox || !S.id ? '' : !online() ? '已自動存在這台電腦' : S.err === 'unknown' ? '這個代碼不在老師的名單裡，成績沒有存到老師那裡' : fails && dirty() ? '現在連不上，先存在這台電腦，連上後會自動補存' : busy || dirty() ? '儲存中…' : S.sentAt ? '已自動儲存（' + S.sentAt + '）' : '';
const showSync = () => { const e = $('#sync'); if (e) e.textContent = syncText(); };
/* 進門時向老師的試算表核對代碼，並取回在其他電腦上的進度 */
async function enter(id) {
  const r = await post({ v: 1, course: C.id, id, code: '' }); if (!r.ok) return r.error || 'bad';
  gotName(r); gotPlan(r);
  if (r.code) { const o = dec(r.code); if (o && o.id === id) { Object.keys(o.lv).forEach(k => { S.lv[k] = better(S.lv[k], o.lv[k]); }); S.day = o.day; S.sent = hash(enc(Object.assign({}, S, { id }))); S.sentAt = new Date().toTimeString().slice(0, 5); } }
  S.err = ''; return '';
}

/* ---------- 圖 ---------- */
const golem = (ch, on) => {
  const a = on ? '#d8d2bf' : '#b9b7ab', b = on ? '#a9a18a' : '#8f8e84', c = on ? '#f3eedd' : '#cfcdc2', eye = on ? '#c2331d' : '#5b5a53';
  const hat = { 1: `<path d="M44 48q36-34 72 0l4 12H40z" fill="${b}"/><path d="M76 22h8v14h-8z" fill="#c2331d"/>`,
    2: `<path d="M38 28h84l-9 32H47z" fill="${b}"/><path d="M38 28h84l-3 9H41z" fill="${c}"/>`,
    3: `<path d="M46 58q-2-26 34-28 36 2 34 28z" fill="${b}"/><path d="M112 40q28-4 34-26l8 26q-14 18-38 14z" fill="#d79a4a"/><path d="M146 14l8 26-6 2-8-23z" fill="#a86d28"/>` }[ch];
  return `<svg viewBox="0 0 160 190" aria-hidden="true"><ellipse cx="82" cy="182" rx="62" ry="7" fill="#0a1a18" opacity=".3"/>
<path d="M46 146h28v36H40q-2-20 6-36zM88 146h28q8 16 6 36H88z" fill="${b}"/>
<path d="${on ? 'M34 98q-22-14-24-46l20-4q4 26 18 36z' : 'M34 94q-20 10-20 56h22q-2-26 10-36z'}" fill="${b}"/><path d="M126 94q20 10 20 56h-22q2-26-10-36z" fill="${b}"/>
<path d="M38 94q42-20 84 0 8 30-2 60-40 12-80 0-10-30-2-60z" fill="${a}"/><path d="M122 94q8 30-2 60-18 6-36 7 24-24 22-72 9 1 16 5z" fill="${b}"/>
<path d="M46 50q34-12 68 0l4 38q-38 14-76 0z" fill="${a}"/><path d="M114 50l4 38q-12 5-24 6 8-22 4-46 9 0 16 2z" fill="${b}"/><path d="M50 53q18-6 34-5l-1 5q-18 0-32 5z" fill="${c}"/>${hat}
${on ? `<circle cx="66" cy="70" r="6" fill="${eye}"/><circle cx="95" cy="70" r="6" fill="${eye}"/><path d="M70 82q10 6 20 0" stroke="#13211f" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<path d="M58 70h15M88 70h15" stroke="${eye}" stroke-width="4" stroke-linecap="round"/>`}
<path d="M66 106h30v34H66z" fill="${on ? '#c2331d' : '#8f8e84'}"/><path d="${{ 1: 'M72 114l8 8-8 8M83 132h9', 2: 'M73 115h16v16H73zM73 123h16', 3: 'M74 116l14 7-14 8M88 114v18' }[ch]}" stroke="#fff" stroke-width="3.5" fill="none"/></svg>`;
};
const land = `<svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
<linearGradient id="g0" x2="0" y2="1"><stop stop-color="#f0c27f"/><stop offset="1" stop-color="#fbecc8"/></linearGradient>
<linearGradient id="g1" x2="0" y2="1"><stop stop-color="#6f9fbd"/><stop offset="1" stop-color="#d9d7b0"/></linearGradient>
<linearGradient id="g2" x2="0" y2="1"><stop stop-color="#1f4f80"/><stop offset=".55" stop-color="#2f8a78"/><stop offset="1" stop-color="#d8c48a"/></linearGradient>
<linearGradient id="g3" x2="0" y2="1"><stop stop-color="#1b5e7e"/><stop offset=".6" stop-color="#1f7a66"/><stop offset="1" stop-color="#17594b"/></linearGradient></defs>
<path fill="url(#g0)" d="M0 0h1200v520H0z"/><circle class="sun" cx="905" cy="112" r="50" fill="#d4492f"/>
<path fill="url(#g1)" d="M0 300q60-70 110-58 40-96 88-60 44 30 80 64 60-30 100 22 90-60 150-14 50-120 110-90 60 40 86 92 70-60 130-20 60-110 120-84 70 40 226 110v200H0z"/>
<g fill="#fbecc8" opacity=".85"><path d="M60 292q80-26 170 0 60-20 130 6-150 22-300-6zM700 268q90-26 180 0 70-14 130 8-160 22-310-8z"/></g>
<path fill="url(#g2)" d="M500 420q24-70 60-86 14-96 54-150 24-34 46 6 24 48 44 82 34-20 58 28 34-90 70-120 28-14 48 34 26 60 58 88 60 20 120 90l142 40v90H470z"/>
<path d="M614 184q-6 70-34 130M660 190q8 70 44 120M832 180q-8 70-30 120M880 214q14 50 50 90" stroke="#163a5f" stroke-width="5" fill="none" opacity=".45"/>
<path fill="#e9dcae" d="M0 402q200-26 420 4 300 30 780-16v130H0z"/>
<path fill="#2d7f98" d="M760 520q30-70 170-84 150-10 270-34v118z"/><path d="M880 470q50-10 96 0M1010 492q60-12 120 0M1060 446q50-8 90 0" stroke="#d6eef0" stroke-width="4" fill="none" stroke-linecap="round"/>
<path fill="url(#g3)" d="M0 420q60-60 120-52 70-60 130 6 60 14 110 62 150 24 260 84H0z"/>
<g><path d="M392 430h62v34h-62zM470 442h48v26h-48z" fill="#fff6df"/><path d="M382 432l41-26 41 26zM462 444l32-20 32 20z" fill="#13211f"/><path d="M416 444h14v20h-14zM488 452h11v16h-11z" fill="#c2331d"/></g>
<g><path d="M1010 440h92l-16 24h-60z" fill="#6b3a1e"/><path d="M1052 372v68M1056 378q34 24 4 54z" stroke="#13211f" stroke-width="4" fill="#c2331d"/></g>
<g fill="#17594b"><path d="M250 420l12-60 12 60zM276 428l10-46 10 46z"/><path d="M664 430l12-56 12 56zM690 436l9-40 9 40z"/></g></svg>`;

/* ---------- 程式碼顯示 ---------- */
const hi = s => { let o = '', last = 0; const re = /(\/\/.*|\/\*.*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(int|char|short|long|float|double|void|unsigned|return|if|else|while|for|do|switch|case|break|continue|sizeof)\b|\b(0x[0-9a-fA-F]+|\d+(?:\.\d+)?)\b/g; let m;
  if (/^\s*#/.test(s)) return `<span class="k">${esc(s)}</span>`;
  while ((m = re.exec(s))) { o += esc(s.slice(last, m.index)) + `<span class="${m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n'}">${esc(m[0])}</span>`; last = re.lastIndex; }
  return o + esc(s.slice(last)); };
const codeView = (src, o = {}) => `<div class="code" ${o.id ? `id="${o.id}"` : ''} tabindex="0" role="region" aria-label="程式碼"><ol>${src.split('\n').map((l, i) => {
  const n = i + 1, inner = `<span>${n}</span><span>${hi(l) || ' '}</span>`;
  return `<li class="${o.now === n ? 'now' : o.err === n ? 'err' : ''}">${o.pick && l.trim() ? `<button data-line="${n}" aria-label="第 ${n} 行：${esc(l.trim())}">${inner}</button>` : inner}</li>`; }).join('')}</ol></div>`;
const vis = s => s.replace(/ /g, '·').replace(/\t/g, '→   ');
const norm = JUDGE.norm, cut = s => s.length > 1500 ? s.slice(0, 1500) + '\n…（輸出太長，後面省略）' : s;

/* ---------- 畫面：入口與地圖 ---------- */
function start(note) {
  R = null;
  app.innerHTML = `<div class="hero tall">${land}<div class="title"><div class="wrap"><h1>${esc(C.title)}</h1><p>${esc(C.intro || '')}</p>
  <form class="gate" id="gate">${note ? `<p class="note" role="status">${esc(note)}</p>` : ''}<label for="sid">你的代碼</label><input id="sid" maxlength="12" autocomplete="off" placeholder="老師發的代碼">
  <small>${online() ? '輸入代碼就會接續你的進度，換電腦也可以。成績會自動交給老師：每關的嘗試次數、花費時間、答錯的觀念、貼上的字數、複習的日期，還有親手刻題交出的程式。請不要輸入姓名。' : '請用老師發的代碼，不要輸入姓名或學號。進度存在這台電腦的瀏覽器裡。'}</small><button class="go" id="in">踏進${esc(CHAPTERS[0].name)}</button>
  <button type="button" class="alt" id="toT">我是老師</button></form></div></div></div>`;
  $('#gate').onsubmit = async e => { e.preventDefault(); const v = $('#sid').value.trim().toUpperCase(), b = $('#in'); if (!/^[A-Z0-9_-]{1,12}$/.test(v)) return say('代碼只能用英文字母和數字'); S = blank();
    if (online()) { b.disabled = true; b.textContent = '確認代碼中…'; let er; try { er = await enter(v); } catch (_) { er = 'net'; }
      if (er === 'unknown') { b.disabled = false; b.textContent = '再試一次'; return say('老師的名單裡沒有這個代碼，檢查有沒有打錯'); } if (er) setTimeout(() => say('現在連不上成績系統，可以先玩，稍後會自動補送'), 50); }
    S.id = asked = v; unstash(); save(); map(); };
  $('#toT').onclick = () => { location.hash = 'teacher'; };
}
const padlock = '<svg class="lock" viewBox="0 0 24 28" aria-hidden="true"><path d="M6 13V8a6 6 0 0 1 12 0v5" fill="none" stroke="#f0cf96" stroke-width="3.4"/><rect x="2" y="12" width="20" height="15" rx="3" fill="#f0cf96"/><path d="M12 17v5" stroke="#13211f" stroke-width="3.4" stroke-linecap="round"/></svg>';
const seals = n => `<span class="seals" role="img" aria-label="${n} 枚印">${[1, 2, 3].map(i => `<i class="${i <= n ? 'y' : ''}"></i>`).join('')}</span>`;
const TYPE = { predict: '預測', type: '預測', trace: '追蹤', bug: '抓錯', parsons: '重排', write: '親手刻' };
/* 這台電腦還沒有名字或每週進度時，先問試算表。連不上就先照舊玩 */
async function lookup() {
  R = null; const who = S.id, cid = C.id; app.innerHTML = '<p class="boot" id="nw">讀取你的資料中…</p>'; const w = $('#nw'); let r = null;
  try { r = await Promise.race([post({ v: 1, course: cid, id: who, code: '' }), new Promise(ok => setTimeout(ok, 8000))]); } catch (_) {}
  if (!w.isConnected || S.id !== who || C.id !== cid) return; asked = who; if (r && r.ok) { gotName(r); gotPlan(r); save(); } map();
}
/* 第一次進來要先取名字 */
function namePage(edit) {
  R = null;
  app.innerHTML = `<div class="hero tall">${land}<div class="title"><div class="wrap"><h1>${edit ? '改名字' : '先取個名字'}</h1><p>這個名字會顯示在你的地圖上${online() ? '，換電腦也看得到' : ''}。</p>
  <form class="gate" id="nf"><label for="nn">你想叫什麼名字？</label><input id="nn" maxlength="40" autocomplete="off" value="${esc(S.name)}"><small>最多 12 個字，之後可以再改。老師也看得到，請不要用真實姓名或學號。</small><button class="go">${edit ? '改好了' : '就叫這個名字'}</button>${edit ? '<button type="button" class="alt" id="nc">取消</button>' : ''}</form></div></div></div>`;
  $('#nf').onsubmit = e => { e.preventDefault(); const v = cleanName($('#nn').value); if (!v) { say('先輸入名字'); return $('#nn').focus(); } if (v !== S.name) { S.name = v; S.nameNew = 1; save(); } scrollTo(0, 0); map(); };
  if (edit) $('#nc').onclick = () => { scrollTo(0, 0); map(); }; scrollTo(0, 0); $('#nn').focus({ preventScroll: true });
}
function map() {
  if (online() && asked !== S.id && (!S.name || S.plan === null)) return lookup();
  if (!S.name) return namePage();
  R = null; drill = null; const n = stars(), r = rank(n), wrong = wrongs().length, again = roundOf().length, nx = RANK.find(q => q[0] > n), next = LEVELS.findIndex((l, i) => open(i) && !done(l.id)), wk = weekly(S.plan, S.now);
  app.innerHTML = `<div class="hero">${land}<div class="title"><div class="wrap"><h1>${esc(C.title)}</h1><div class="rank"><span class="me">${esc(S.name)}<small>代碼 ${esc(S.id)}</small></span><span>${r[1]}</span><i><b style="width:${nx ? (n - r[0]) / (nx[0] - r[0]) * 100 : 100}%"></b></i><span>${n} 枚印${nx ? `，再 ${nx[0] - n} 枚升為${nx[1]}` : ''}</span></div>${wk.all ? '' : `<p class="week">${padlock}${wk.upto ? `目前開放到 ${esc(wk.upto.id)}` : '關卡還沒開放'}${wk.date ? `，${md(wk.date).trim()} 開放${wk.upto ? '下一批' : '第一批'}` : ''}</p>`}${wrong ? `<button id="rv">錯題複習${again ? `（${again} 關）` : ''}</button>` : ''}</div></div></div>
  ${CHAPTERS.map(c => { const ls = LEVELS.filter(l => l.ch === c.id), awake = !!ls.length && done(ls[ls.length - 1].id), all = !!ls.length && ls.every(shut);
    return `<section class="chap c${look(c)} ${all ? 'shut' : ''} on-dark"><div class="wrap"><div class="who">${golem(look(c), awake)}${all ? padlock : ''}</div><div><h2>${esc(c.name)}${all ? padlock : ''}</h2><p class="sub">${esc(c.topic || '')}${c.slides ? '（配合 ' + esc(c.slides) + '）' : ''}。${all ? `這一章${md(shut(ls[0]))}開放。` : esc(c.golem || '石偶') + (awake ? '已經甦醒。' : '還在沉睡。')}</p>
    <ul class="stones">${ls.map(l => { const i = LEVELS.indexOf(l), o = open(i), q = S.lv[l.id], k = shut(l); return `<li><button class="stone ${k ? 'shut' : i === next ? 'next' : ''} ${l.boss ? 'boss' : ''}" data-l="${esc(l.id)}" ${o ? '' : 'disabled'}><span><b>${esc(l.title)}</b><br><small>${esc(l.id)}　${k ? md(k).trim() + (k === 'later' ? '' : ' ') + '開放' : (l.boss ? '首領' : TYPE[l.type]) + (o ? '' : '，未解鎖')}</small></span><span class="end">${seals(q ? q.s : 0)}${k ? padlock : ''}</span></button></li>`; }).join('')}</ul></div></div></section>`; }).join('')}
  ${C.next ? `<section class="chap fog"><div class="wrap" style="display:block"><h2>${esc(C.next.name)}</h2><p>${esc(C.next.text)}</p></div></section>` : ''}
  <footer class="foot on-dark"><div class="wrap"><h2>自動儲存</h2><p id="sync" style="font-weight:700">${syncText()}</p><p>${online() ? '每完成一關就會自動儲存。換電腦時，輸入同一個代碼就能接著玩。' : '每完成一關就會自動存在這台電腦的瀏覽器裡。'}</p>
  <div class="row"><button class="alt" id="rename">改名字</button><button class="alt" id="out">登出</button><button class="alt" id="toT">教師後台</button></div></div></footer>`;
  if (dirty()) soon(1); checkPlan();
  $$('.stone').forEach(b => b.onclick = () => play(b.dataset.l));
  if (wrong) $('#rv').onclick = () => { review(); scrollTo(0, 0); };
  $('#rename').onclick = () => namePage(true);
  $('#out').onclick = () => { const kept = seatOut(); scrollTo(0, 0); start('已登出。' + kept); };
  $('#toT').onclick = () => { location.hash = 'teacher'; };
}

/* ---------- 錯題複習 ----------
   答錯過、後來有過關的關卡，可以拿來重練。只記下複習的日子，次數、時間和印都不變。
   答得穩（拿得到 3 枚印的表現）就隔 7 天再考一次，連續兩次都穩算熟了；答得不穩，隔天再練 */
let drill = null;      // 正在複習：{ ids, i, good }
const dayNo = () => Math.floor(Date.parse(today()) / 864e5), dayMd = n => new Date(n * 864e5).toISOString().slice(5, 10).split('-').map(Number).join('/');
const missed = v => Object.values(v.m).reduce((n, k) => n + k, 0), wrongs = () => LEVELS.filter(l => { const v = S.lv[l.id]; return v && v.s && missed(v) && !shut(l); });
const nextDay = v => { const t = dayNo(), d = (v.d || 0) > t ? 0 : v.d || 0, at = d + (v.n ? 7 : 1); return v.n >= 2 ? -1 : !d || at <= t ? 0 : at; };      // 0 現在就能複習，-1 熟了，其他是下次的日子
function roundOf() {
  let w = 0; const a = wrongs().filter(l => !nextDay(S.lv[l.id])).sort((x, y) => missed(S.lv[y.id]) - missed(S.lv[x.id])).filter(l => l.type !== 'write' || !w++).slice(0, 5);
  return a.sort((x, y) => (x.type === 'write') - (y.type === 'write')).map(l => l.id);
}
const idea = k => TAGS[k] && k !== 'other' && k !== 'output';      // 「輸出內容不符」只是現象，不是觀念
const slips = v => Object.keys(v.m).filter(idea).sort((a, b) => v.m[b] - v.m[a]).map(k => TAGS[k]);
function drilled(v, good) {
  const due = !nextDay(v), t = dayNo(); if (good) drill.good++;
  if (good && due) { v.n = (v.n || 0) + 1; v.d = t; return v.n >= 2 ? '隔了幾天還是答得很穩，這一關算熟了。' : '這次答得很穩。7 天後會再出現一次，看你是不是真的記住了。'; }
  if (good) return v.n >= 2 ? '還是一樣熟。' : v.n ? `答得很穩。${dayMd(nextDay(v))} 會再出現一次。` : '答對了。今天已經練過這一關，明天再答穩一次才算。';
  v.n = 0; v.d = t; return '最後有答對，但還不太穩。明天會再出現，到時候試著不看提示、一次答對。';
}
const practice = ids => { drill = { ids, i: 0, good: 0 }; play(ids[0]); };
function review(end) {
  R = null; drill = null; const ws = wrongs(), ids = roundOf(), at = l => nextDay(S.lv[l.id]), later = ws.map(at).filter(x => x > 0).sort((a, b) => a - b)[0], c = {};
  ws.forEach(l => Object.keys(S.lv[l.id].m).filter(idea).forEach(k => (c[k] = c[k] || []).push(l.id))); const top = Object.entries(c).sort((a, b) => b[1].length - a[1].length).slice(0, 5);
  const list = (name, a) => a.length ? `<h3>${name}</h3><ul class="redo">${a.map(l => `<li><button class="alt" data-r="${esc(l.id)}">${esc(l.id)}　${esc(l.title)}</button><small>${TYPE[l.type]}，答錯過 ${missed(S.lv[l.id])} 次${at(l) > 0 ? `，${dayMd(at(l))} 再複習` : ''}</small></li>`).join('')}</ul>` : '';
  app.innerHTML = `<div class="teach"><header class="top c1 on-dark"><div class="wrap"><button id="back">回地圖</button><h1>錯題複習</h1></div></header><div class="wrap">
  <section>${end ? `<h2>這一輪複習完了</h2><p>${end.ids.length} 關裡，有 <b>${end.good} 關</b>答得很穩。</p>` : '<p>這裡是你答錯過、後來有過關的關卡。再練一次會記得更牢，複習不會影響成績。</p>'}
  ${ids.length ? `<div class="row"><button class="go" id="rgo">${end ? '再複習' : '開始複習'} ${ids.length} 關</button></div>` : `<p><b>今天沒有要複習的關卡了。</b>${later ? `下一次是 ${dayMd(later)}。` : ''}</p>`}<p id="sync">${syncText()}</p></section>
  ${top.length ? `<section><h2>要小心的觀念</h2><ul class="care">${top.map(([k, a]) => `<li><b>${esc(TAGS[k])}</b>　${esc(a.slice(0, 6).join('、'))}${a.length > 6 ? ` 等 ${a.length} 關` : ''}</li>`).join('')}</ul></section>` : ''}
  <section><h2>答錯過的關卡</h2><p>答得穩，7 天後會再出現一次。連續兩次都穩就算熟了。答得不穩，隔天再練。</p>${list('可以複習', ws.filter(l => at(l) === 0))}${list('過幾天再複習', ws.filter(l => at(l) > 0))}${list('已經熟了', ws.filter(l => at(l) < 0))}</section></div></div>`;
  $('#back').onclick = () => { map(); scrollTo(0, 0); }; if (ids.length) $('#rgo').onclick = () => practice(ids); $$('[data-r]').forEach(b => b.onclick = () => practice([b.dataset.r]));
}
/* ---------- 關卡 ---------- */
const opts = (L, stdin, t) => ({ stdin, files: (t && t.files) || L.files, args: (t && t.args) || L.args });
const fileBox = (n, t) => `<div>檔案 <code>${esc(n)}</code><pre>${t ? esc(t) : '（空的）'}</pre></div>`;
function play(id, keep) {
  if (shut(byId[id])) return map();
  const L = byId[id], q = rec(id);
  R = Object.assign({ id, a: 0, h: 0, solved: false, was: !!q.s, src: '', order: [], picked: false, out: {} }, keep || {});
  if (!keep) { R.src = S.draft[id] || L.start || L.code || ''; if (L.type === 'bug') R.src = L.code; if (L.type === 'parsons') { const all = [...L.lines, ...(L.fake || []).map(f => f.t)]; const real = L.lines.length; R.frag = all; do R.pool = shuffle(all.map((_, i) => i)); while (real > 1 && R.pool.filter(k => k < real).every((k, i) => k === i)); } }
  app.innerHTML = `<header class="top c${look(chOf(L))} on-dark"><div class="wrap"><button id="back">${backTo()}</button><h1>${esc(L.title)}<small>${drill ? `複習 ${drill.i + 1}／${drill.ids.length}　` : ''}${esc(L.id)}　${esc(L.concept || '')}</small></h1><button id="hint" ${(L.hints || []).length ? '' : 'hidden'}>提示</button></div></header>
  <div class="tale c${look(chOf(L))}"><div class="wrap">${golem(look(chOf(L)), false)}<div><div>${(L.story || []).map(p => `<p>${esc(p)}</p>`).join('')}</div></div></div></div>
  <div class="wrap play"><section id="work"><p class="ask">${esc(L.ask)}</p>${L.stdin && L.type !== 'write' ? `<p>鍵盤輸入：<code>${esc(L.stdin)}</code></p>` : ''}${L.args ? `<p>執行指令：<code>${esc(L.args.join(' '))}</code></p>` : ''}${L.files ? `<div class="cmp">${Object.entries(L.files).map(([n, t]) => fileBox(n, t)).join('')}</div>` : ''}${L.show ? `<div class="cmp"><div>${L.stdin ? `輸入 <code>${esc(L.stdin)}</code> 時，` : ''}輸出要長這樣${L.dots || /\t/.test(L.show) ? '（· 是空白，→ 是 tab）' : ''}<pre>${esc(L.dots || /\t/.test(L.show) ? vis(L.show) : L.show)}</pre></div></div>` : ''}<div id="act" style="display:grid;gap:14px"></div><div id="fb" aria-live="polite"></div></section><section class="stage" id="stage"></section></div>`;
  $('#back').onclick = leave;
  $('#hint').onclick = hint;
  $('#stage').innerHTML = `<h2>石室</h2><p class="empty">${{ predict: '先自己想。答對之後，這裡可以一步一步看程式怎麼跑。', type: '先自己算。答對之後，這裡可以一步一步看程式怎麼跑。', trace: '先自己追。答對之後，這裡可以一步一步核對。' }[L.type] || '執行之後，這裡會顯示輸出，也能一步一步看每個變數的變化。'}</p>`;
  ACT[L.type](L); if (!keep) scrollTo(0, 0);
  if (R.solved) win(L, true);
}
const peeking = () => !!sandbox && sandbox.to === 'levels', backTo = () => peeking() ? '回關卡內容' : sandbox ? '回編輯器' : drill ? '回複習' : '回地圖';
const leave = () => { if (sandbox) { const b = sandbox, id = R && R.id; sandbox = null; setCourse(b.C); S = b.S; R = null; if (b.to === 'levels') { lvSel = id || lvSel; return gate(levelsPage, 1); } return EDITOR.show(); } if (drill) review(); else map(); scrollTo(0, 0); };
/* 選項和碎片每次打開關卡都重新洗牌。碎片洗完如果剛好就是答案，再洗一次 */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fb = (h, c) => { const f = $('#fb'); if (f) f.innerHTML = h ? `<div class="fb ${c || ''}">${h}</div>` : ''; };
const counted = () => !R.was && !sandbox;      // 通關後重玩不再累計，避免污染學習紀錄
const miss = tag => { R.a++; if (counted()) { const q = rec(R.id); q.a++; tag = TAGS[tag] ? tag : 'other'; q.m[tag] = (q.m[tag] || 0) + 1; } save(); };
function hint() {
  const L = byId[R.id]; if (R.h < L.hints.length) { R.h++; if (counted() && !R.solved) rec(R.id).h = Math.max(rec(R.id).h, R.h); save(); }
  fb(`<h3>提示 ${R.h}／${L.hints.length}</h3>${L.hints.slice(0, R.h).map(x => `<p>${esc(x)}</p>`).join('')}`, 'info');
}
function solved(L, note) {
  if (R.solved) return; R.solved = true; R.a++;
  const q = rec(L.id), easy = ['write', 'bug'].includes(L.type) ? [2, 6] : [1, 3];
  let s = R.a <= easy[0] && !R.h ? 3 : R.a <= easy[1] && R.h <= 1 ? 2 : 1; if (R.quizMiss) s = Math.min(s, 2);
  if (drill) R.told = drilled(q, s === 3); else { if (counted()) q.a++; q.s = Math.max(q.s, s); if (L.type === 'write') keepSrc(L.id, 1); } R.s = s; R.note = note || ''; delete S.draft[L.id]; save(); win(L); sync();
}
function win(L, quiet) {
  const i = LEVELS.indexOf(L), last = i === LEVELS.length - 1 || (!!sandbox && !peeking()), tail = (!sandbox || peeking()) && (last || LEVELS[i + 1].ch !== L.ch) ? (chOf(L).end || []).concat(last ? EPILOGUE : []) : [], wait = last ? '' : shut(LEVELS[i + 1]);
  $('.tale svg').outerHTML = golem(look(chOf(L)), true);
  if (drill) {
    const more = drill.i + 1 < drill.ids.length, old = slips(S.lv[L.id]);
    fb(`<h3>答對了</h3><p>${R.note ? esc(R.note) + '　' : ''}${esc(R.told)}</p>${old.length ? `<p>以前在這裡弄錯過：${esc(old.join('、'))}。</p>` : ''}<p id="sync">${syncText()}</p><div class="row"><button class="go" id="next">${more ? `下一關（${drill.i + 2}／${drill.ids.length}）` : '看結果'}</button></div>`, 'ok on-dark');
    $('#next').onclick = () => { if (more) { drill.i++; play(drill.ids[drill.i]); } else review(drill); scrollTo(0, 0); };
  } else {
  fb(`<h3>${L.boss ? esc(chOf(L).golem || '石偶') + '醒了' : '銘文生效了'}</h3><p>${R.note ? esc(R.note) + '　' : ''}得到 ${R.s} 枚印。${R.s < 3 ? '想拿滿可以重玩，不看提示、少試幾次。' : ''}</p>${tail.map(p => `<p style="font-family:var(--kai);font-size:19px">${esc(p)}</p>`).join('')}${wait ? `<p>目前開放的關卡都到這裡了，下一關${md(wait)}開放。</p>` : ''}<p id="sync">${syncText()}</p><div class="row"><button class="go" id="next">${last || wait ? backTo() : '下一塊石碑'}</button><button class="alt" id="again">重玩</button></div>`, 'ok on-dark');
  $('#next').onclick = () => { if (last || wait) leave(); else play(LEVELS[i + 1].id); scrollTo(0, 0); }; $('#again').onclick = () => play(L.id);
  }
  if (['predict', 'type', 'trace'].includes(L.type)) stepper(L.code, CVM.run(L.code, opts(L, L.stdin)));
  if (!quiet) $('#fb').scrollIntoView({ block: 'nearest' });
}

/* 逐步執行 */
function stepper(src, r) {
  const st = $('#stage'), T = r.steps; if (!T.length) { st.innerHTML = `<h2>石室</h2><p class="empty">程式還沒通過編譯，所以沒有執行。先處理左邊的編譯訊息。</p>`; return; }
  let i = 0;
  st.innerHTML = `<h2>逐步執行</h2><div class="step"><button class="alt" id="s0">上一步</button><button id="s1">下一步</button><input type="range" id="sr" min="0" max="${T.length - 1}" value="0" aria-label="執行步驟"><span id="sn"></span></div><p id="st"></p><div id="sc"></div><h3>石匣（變數）</h3><div class="boxes" id="sv"></div><div id="sa" style="display:grid;gap:12px"></div><div id="sh"></div><div id="sf"></div><h3>輸出</h3><pre class="term" id="so"></pre>`;
  $('#sc').innerHTML = codeView(src, { id: 'stepcode' }); const lis = $$('#stepcode li');
  const draw = () => {
    const s = T[i], p = T[i - 1]; lis.forEach((l, n) => l.classList.toggle('now', n + 1 === s.line));
    $('#sn').textContent = `${i + 1}／${T.length}`; $('#sr').value = i; $('#s0').disabled = !i; $('#s1').disabled = i === T.length - 1;
    $('#st').textContent = s.end ? (r.error ? '程式在這裡停住：' + r.error.zh : `程式結束，總共約 ${r.ops} 步。`) : `接下來要執行第 ${s.line} 行${s.fn && s.fn !== 'main' ? '（在 ' + s.fn + ' 裡）' : ''}。`;
    const plain = s.vars.filter(v => !v.items && !v.rows); $('#sa').innerHTML = s.vars.filter(v => v.items || v.rows).map(v => v.rows ? gridView(v, p) : arrView(v, s.vars, p)).join(''); $('#sf').innerHTML = s.files ? `<h3>檔案</h3><div class="cmp">${s.files.map(f => fileBox(f.n, f.t)).join('')}</div>` : ''; $('#sh').innerHTML = s.heap && s.heap.length ? heapView(s, p) : '';
    $('#sv').innerHTML = s.vars.length ? plain.map(v => { const o = p && p.vars.find(x => x.addr === v.addr && x.name === v.name), ch = p && (!o || o.val !== v.val);
      return `<div class="box ${ch ? 'chg' : ''}"><b>${esc(v.name)}</b><span class="${v.val === null ? 'junk' : ''}">${v.val === null ? '垃圾值' : esc(v.k === 'ptr' ? ptrText(v.to, s, v.val) : v.k === 'struct' && v.refs ? v.refs.reduce((t, x) => (s.heap || []).some(b => b.a === x.to) ? t.replace('0x' + x.to.toString(16), '→ 節點') : t, v.val) : v.val)}</span><small>${esc(v.type)}，${v.size} 位元組</small></div>`; }).join('') : '<p>還沒有任何變數。</p>';
    $('#so').textContent = s.text || '（還沒有輸出）';
  };
  $('#s0').onclick = () => { i = Math.max(0, i - 1); draw(); }; $('#s1').onclick = () => { i = Math.min(T.length - 1, i + 1); draw(); }; $('#sr').oninput = e => { i = +e.target.value; draw(); }; draw();
}

const ptrText = (to, s, val) => { if (!to) return 'NULL'; const v = s.vars.find(x => to >= x.addr && to < x.addr + x.size); if (v) return '→ ' + v.name + (v.items && to > v.addr ? '[' + (to - v.addr) / (v.size / v.items.length) + ']' : ''); const b = (s.heap || []).find(b => to >= b.a && to < b.a + b.size); if (b) return b.items ? '→ 第 ' + (to - b.a) / (b.size / b.items.length) + ' 格' : '→ 節點'; return /^["→]/.test(val || '') ? (val[0] === '"' ? '→ ' : '') + val : '0x' + to.toString(16); };
const IDX = /^(i|j|k|l|r|m|lo|hi|low|high|left|right|mid|min|max|pivot|p|q|u|v|top|front|rear|head|tail|h|t)$/;
/* 陣列：畫成一格一格，並在下方標出哪些變數正指著它 */
const arrView = (v, vars, p) => { const o = p && p.vars.find(x => x.addr === v.addr && x.name === v.name), n = v.items.length;
  return `<div><b style="font-family:var(--mono)">${esc(v.name)}</b><div class="scroll"><div class="arr">${v.items.map((x, i) => { const w = vars.filter(q => q.k === 'int' && IDX.test(q.name) && q.val === String(i)).map(q => q.name); return `<div><span class="${o && o.items && o.items[i] !== x ? 'chg' : ''}">${x === null ? '?' : esc(x)}</span><small>${i}</small><em>${esc(w.join(' '))}</em></div>`; }).join('')}</div></div></div>`; };
/* 二維陣列：一列一列畫 */
const gridView = (v, p) => { const o = p && p.vars.find(x => x.addr === v.addr && x.name === v.name);
  return `<div><b style="font-family:var(--mono)">${esc(v.name)}</b><div class="scroll">${v.rows.map((r, i) => `<div class="arr"><div class="rowno"><small>[${i}]</small></div>${(r || []).map((x, j) => `<div><span class="${o && o.rows && o.rows[i][j] !== x ? 'chg' : ''}">${x === null ? '?' : esc(x)}</span>${i === v.rows.length - 1 ? `<small>${j}</small>` : ''}</div>`).join('')}</div>`).join('')}</div></div>`; };
/* malloc 出來的節點：依指標畫成鏈或樹 */
const heapView = (s, p) => {
  const H = s.heap, at = new Map(H.map(b => [b.a, b])), pos = new Map(), len = Math.max(6, ...H.map(b => b.items ? 14 : Math.max(0, ...(b.fields || []).map(f => (f.n + ' = ' + (f.to !== undefined && !/^"/.test(f.val || '') ? 'NULL' : f.val === null ? '?' : f.val)).length)))), W = Math.min(150, len * 8.6 + 22), G = 50, roots = s.vars.flatMap(v => (v.k === 'ptr' ? [{ name: v.name, to: v.to }] : []).concat((v.refs || []).map(x => ({ name: v.name + x.n, to: x.to })))).filter(x => at.has(x.to)), lbl = b => roots.filter(v => v.to === b.a).map(v => v.name).join(' ');
  const kids = b => b.fields ? b.fields.filter(f => f.self).map(f => at.get(f.to)) : [], tree = H.some(b => b.fields && b.fields.filter(f => f.self).length > 1);
  let x = 0, y = 0, maxY = 0;
  const order = [...new Set([...roots.map(v => at.get(v.to)), ...H])];
  if (tree) { let nx = 0; const go = (b, d) => { if (!b || pos.has(b) || d > 40) return; pos.set(b, null); const k = kids(b); go(k[0], d + 1); pos.set(b, [nx++, d]); maxY = Math.max(maxY, d); k.slice(1).forEach(q => go(q, d + 1)); };
    const isKid = new Set(H.flatMap(kids)); order.filter(b => !isKid.has(b)).concat(order).forEach(b => go(b, 0)); }
  else { const isKid = new Set(H.flatMap(b => kids(b).filter(q => q !== b))); order.filter(b => !isKid.has(b)).concat(order).forEach(b => { if (pos.has(b)) return; x = 0; while (b && !pos.has(b)) { pos.set(b, [x++, y]); b = kids(b)[0]; } maxY = y; y++; }); }
  const hgt = b => 26 + 20 * Math.max(1, b.items ? Math.ceil(b.items.length / 4) : (b.fields || []).length), RH = Math.max(...H.map(hgt)) + 58;
  const xy = b => { const q = pos.get(b) || [0, 0]; return [10 + q[0] * (W + G) * (tree ? .5 : 1), 30 + q[1] * RH]; }, reach = new Set(), mark = b => { if (!b || reach.has(b)) return; reach.add(b); (b.fields || []).forEach(f => mark(at.get(f.to))); };
  roots.forEach(v => mark(at.get(v.to))); s.vars.filter(v => v.k !== 'ptr' || !at.has(v.to)).forEach(() => {});
  const w = Math.max(...H.map(b => xy(b)[0] + Math.max(W, lbl(b) ? (lbl(b).length + 2) * 9 : 0))) + 14, h = 30 + (maxY + 1) * RH; let e = '';
  const box = H.map(b => { const [X, Y] = xy(b), old = p && p.heap && p.heap.find(q => q.a === b.a), new_ = p && !old, lb = lbl(b);
    const rows = b.items ? Array.from({ length: Math.ceil(b.items.length / 4) }, (_, i) => b.items.slice(i * 4, i * 4 + 4).map(q => q === null ? '?' : q).join('  ')) : (b.fields || []).map((f, i) => { const T = at.get(f.to), c = old && old.fields[i].val !== f.val; if (T) { const [tx, ty] = xy(T), sy = Y + 36 + i * 20;
      e += T === b ? `<path d="M${X + W} ${sy}q26 -10 0 -${sy - Y + 6}"/>` : tree ? `<path d="M${X + W / 2 + (i ? 14 : -14)} ${Y + hgt(b)}L${tx + W / 2} ${ty - 5}"/>` : tx > X && ty === Y ? `<path d="M${X + W} ${sy}L${tx - 5} ${Math.min(sy, ty + hgt(T) - 8)}"/>` : `<path d="M${X + W} ${sy}C${X + W + 40} ${sy} ${tx - 40} ${ty + 16} ${tx - 5} ${ty + 16}"/>`; }
      return { t: f.n + ' = ' + (f.to !== undefined ? (f.to ? (T ? '●' : /^"/.test(f.val || '') ? f.val : '其他') : 'NULL') : f.val === null ? '?' : f.val), c }; });
    return `<g><rect x="${X}" y="${Y}" width="${W}" height="${hgt(b)}" rx="6" fill="${reach.has(b) ? '#e9e4d6' : '#f3d9d2'}" stroke="${new_ ? '#c2331d' : '#13211f'}" stroke-width="${new_ ? 3 : 1.5}"/>${lb ? `<text x="${X + 2}" y="${Y - 8}" fill="#c2331d" font-weight="700">${esc(lb)} ↓</text>` : ''}${rows.map((q, i) => `<text x="${X + 10}" y="${Y + 24 + i * 20}" fill="${q.c ? '#c2331d' : '#13211f'}" ${q.c ? 'font-weight="700"' : ''}>${esc(q.t === undefined ? q : q.t).slice(0, 15)}</text>`).join('')}</g>`; }).join('');
  return `<h3>malloc 出來的節點</h3><p style="font-size:14px;color:var(--mut)">紅底是目前這個函式裡沒有變數指得到的節點。</p><div class="scroll heap"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="記憶體中的節點，共 ${H.length} 個"><defs><marker id="ar" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0l9 4.5-9 4.5z" fill="#1f4f80"/></marker></defs>${box}<g fill="none" stroke="#1f4f80" stroke-width="2.5" marker-end="url(#ar)">${e.replace(/<path /g, '<path marker-end="url(#ar)" ')}</g></svg></div>`;
};

/* 執行結果的訊息 */
const report = r => {
  const line = e => `第 ${e.line} 行：${r.phase === 'compile' ? 'error' : '執行錯誤'}: ${e.en}`;
  return (r.error ? `<div class="msg">${esc(line(r.error))}</div><details><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700">先自己讀讀看，再打開中文解釋</summary><p>${esc(r.error.zh)}</p></details>` : '')
    + (r.warnings.length ? `<div class="msg w">${r.warnings.map(w => esc(`第 ${w.line} 行：warning: ${w.en}`)).join('\n')}</div><details><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700">警告的中文解釋</summary>${r.warnings.map(w => `<p>第 ${w.line} 行：${esc(w.zh)}</p>`).join('')}</details>` : '');
};
const compare = (got, want) => {
  got = cut(got); const a = norm(got).split('\n'), b = norm(want).split('\n'); let k = 0; while (k < Math.max(a.length, b.length) && a[k] === b[k]) k++;
  const f = x => x.map((l, i) => i === k ? `<mark>${esc(vis(l)) || '（空白行）'}</mark>` : esc(vis(l))).join('\n');
  return `<p>從第 ${k + 1} 行開始不一樣。（· 是空白，→ 是 tab）</p><div class="cmp"><div>你的輸出<pre>${got ? f(a) : '（沒有輸出）'}</pre></div><div>應該是<pre>${f(b)}</pre></div></div>`;
};
/* 評分：回傳 null 代表通過 */
function judge(L, src) {
  const j = JUDGE.evaluate(L, src), t = j.t, lb = t && (t.label || '第 ' + (j.i + 1) + ' 組測試'); if (j.first) { stepper(src, j.first); if ($('.ed')) gutter(j.first.error ? j.first.error.line : 0); }
  if (j.ok) return null;
  const h = {
    swap: () => `<h3>${esc(lb)}</h3><p>找不到要修改的那個設定，請照題目的寫法宣告變數。</p>`,
    error: () => `<h3>${j.r.phase === 'compile' ? '編譯沒有通過' : '執行到一半停住了'}</h3>${j.i ? `<p>${esc(lb)}時發生：</p>` : ''}${report(j.r)}`,
    out: () => `<h3>${j.i ? esc(lb) + '，結果就不對了' : '輸出不一樣'}</h3>${j.i && (t.swap || t.mutate) ? '<p>這代表有些答案是寫死的，沒有跟著變數改變。</p>' : ''}${j.note ? `<p>${esc(j.note)}</p>` : ''}${compare(j.r.out, t.out)}${report(j.r)}`,
    must: () => `<h3>輸出對了，但還差一點</h3><p>${esc(j.note)}。</p>`,
    slow: () => `<h3>答案對，但太花力氣</h3><p>你的程式用了約 ${j.r.ops} 步，這一關的上限是 ${L.maxOps} 步。想想有沒有不用每個都看的方法。</p>`,
    leak: () => `<h3>還有記憶體沒有歸還</h3><p>有 ${j.r.leaks} 塊 malloc 的記憶體沒有 free。</p>` }[j.kind]();
  return { tag: j.tag, h };
}
/* 編輯器 */
let lastCopy = '';
const editor = () => `<div class="ed"><pre id="gut" aria-hidden="true"></pre><textarea id="ed" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="程式編輯區。按 Esc 再按 Tab 可離開">${esc(R.src)}</textarea></div>`;
const gutter = err => { const n = $('#ed').value.split('\n').length; $('#gut').innerHTML = Array.from({ length: n }, (_, i) => i + 1 === err ? `<b>${i + 1}</b>` : i + 1).join('\n'); };
function wire() {
  const e = $('#ed'); let free = false; gutter(); const grow = () => { const h = Math.max(300, e.value.split('\n').length * 26 + 50); if (h > e.offsetHeight) e.style.height = h + 'px'; }; grow();
  const ins = t => { if (!document.execCommand('insertText', false, t)) { e.setRangeText(t, e.selectionStart, e.selectionEnd, 'end'); e.dispatchEvent(new Event('input')); } };
  e.oninput = () => { R.src = e.value; if (byId[R.id].type === 'write') { S.draft[R.id] = e.value; save(); } gutter(); grow(); };
  e.onscroll = () => { $('#gut').scrollTop = e.scrollTop; };
  e.onkeydown = k => { if (k.key === 'Escape') { free = true; return; } if (k.key === 'Tab' && !free && !k.shiftKey) { k.preventDefault(); ins('    '); } else if (k.key === 'Enter' && !k.isComposing) { k.preventDefault(); const l = e.value.slice(0, e.selectionStart).split('\n').pop(); ins('\n' + /^\s*/.exec(l)[0] + (/\{\s*$/.test(l) ? '    ' : '')); } if (k.key !== 'Tab') free = false; };
  e.oncopy = e.oncut = () => { lastCopy = e.value.slice(e.selectionStart, e.selectionEnd); };
  e.onpaste = p => { const t = (p.clipboardData || { getData: () => '' }).getData('text'); if (t !== lastCopy && t.length > 20 && counted()) { rec(R.id).p += t.length; save(); } };
}
/* 守門問題：從學生自己的程式出題 */
function quiz(L, src) {
  const r = CVM.run(src, opts(L, L.tests[0].in, L.tests[0])), T = r.steps, lines = src.split('\n'), qs = [];
  const seen = {}; T.forEach(s => { seen[s.line] = (seen[s.line] || 0) + 1; });
  const cand = [...new Set(T.filter(s => s.line).map(s => s.line))], given = new Set((L.start || '').split('\n').map(x => x.trim())), first = {};
  for (let i = 0; i < T.length - 1; i++) {
    const a = T[i], b = T[i + 1], txt = b.text.slice(a.text.length), one = seen[a.line] === 1, mine = !given.has((lines[a.line - 1] || '').trim());
    if (first[a.line]) continue; first[a.line] = 1; if (a.fn !== b.fn && !b.end) continue;
    if (one && txt.trim() && !txt.trimEnd().includes('\n') && cand.length > 2) qs.push({ q: `你的輸出裡，第 ${a.text.split('\n').length} 行的「${vis(txt.trim()).replace(/→ +/g, '→')}」是哪一行程式印出來的？`, pick: 1, a: a.line, why: `第 ${a.line} 行執行之後，輸出才多了這一段。`, mine });
    b.vars.forEach(v => { const o = a.vars.find(x => x.name === v.name && x.addr === v.addr); if ((!o || o.val !== v.val) && v.val !== null && ['int', 'flt'].includes(v.k)) { const c = /\((-?\d+)\)$/.exec(v.val), alt = c && +c[1] > 32 && +c[1] < 127 ? String.fromCharCode(+c[1]) : ''; qs.push({ q: `第 ${a.line} 行${one ? '' : '第一次'}執行完後，變數 ${v.name} 的值是多少？（${alt ? '填字元或它的 ASCII 數字都可以' : '請填數字'}）`, a: c ? c[1] : v.val, alt, why: `第 ${a.line} 行${one ? '' : '第一次執行時'}把 ${v.name} 變成 ${v.val}。`, easy: !o, mine }); }
      const nd = v.k === 'ptr' && (!o || o.val !== v.val) && (b.heap || []).find(h => h.a === v.to), f = nd && nd.fields && nd.fields.find(x => x.to === undefined && x.val !== null && /^-?\d+$/.test(x.val));
      if (f) qs.push({ q: `第 ${a.line} 行${one ? '' : '第一次'}執行完後，${v.name} 指到的節點，它的 ${f.n} 是多少？（請填數字）`, a: f.val, why: `那時候 ${v.name} 指向 ${f.n} = ${f.val} 的節點。`, easy: !o, mine }); });
  }
  if (!qs.length) return solved(L);
  const only = f => { if (qs.some(f)) for (let i = qs.length; i--;) if (!f(qs[i])) qs.splice(i, 1); };
  only(x => x.mine); only(x => !x.easy);      // 優先問學生自己寫的行，再避開剛宣告的值
  const Q = qs[Math.floor(Math.random() * qs.length)];
  $('#act').inert = true;
  fb(`<h3>輸出全對。師父再問一題</h3><p>${L.tests[0].in ? `輸入是 <code>${esc(L.tests[0].in)}</code> 時，` : ''}${esc(Q.q)}</p>${Q.pick ? `<div id="qz">${codeView(src, { pick: 1 })}</div>` : `<form class="row" id="qf"><input id="qa" inputmode="${Q.alt ? 'text' : 'decimal'}" autocomplete="off" style="max-width:180px" aria-label="答案"><button class="go">回答</button></form>`}`, 'info');
  $('#stage').innerHTML = '<h2>石室</h2><p class="empty">先看著自己的程式回答，不用執行。</p>';
  const ans = v => { const ok = String(v).trim() !== '' && (Q.pick ? +v === Q.a : String(v).trim() === Q.a || Number(v) === Number(Q.a) || (!!Q.alt && String(v).trim().replace(/^'(.)'$/, '$1') === Q.alt)); $('#act').inert = false;
    if (counted()) rec(L.id).u = ok ? 1 : 0; R.quizMiss = !ok; solved(L, ok ? '你說得出自己的程式在做什麼。' : `正確答案是${Q.pick ? '第 ' + Q.a + ' 行' : ' ' + (Q.alt ? Q.alt + '（' + Q.a + '）' : Q.a)}。${Q.why}`); stepper(src, r); };
  if (Q.pick) $$('#qz [data-line]').forEach(b => b.onclick = () => ans(b.dataset.line)); else { $('#qf').onsubmit = e => { e.preventDefault(); if ($('#qa').value.trim()) ans($('#qa').value); }; $('#qa').focus(); }
  $('#fb').scrollIntoView({ block: 'nearest' });
}

const ACT = {
  predict(L) {
    const ch = R.pool || (R.pool = shuffle(L.choices.map((c, i) => i)));
    $('#act').innerHTML = codeView(L.code) + `<div class="cho">${ch.map(i => `<button data-i="${i}">${L.noout ? `<span class="plain">${esc(L.choices[i].t)}</span>` : `<pre>${esc(L.dots ? vis(L.choices[i].t) : L.choices[i].t)}</pre>`}</button>`).join('')}</div>`;
    $$('.cho button').forEach(b => b.onclick = () => { if (R.solved) return; const c = L.choices[b.dataset.i];
      if (c.ok) { b.classList.add('yes'); $$('.cho button').forEach(x => x.disabled = x !== b); solved(L); } else { b.classList.add('no'); b.disabled = true; miss(c.tag); fb(`<h3>不是這個</h3><p>${esc(c.why || '再讀一次程式。')}</p>`); } });
  },
  type(L) {
    $('#act').innerHTML = codeView(L.code) + `<form id="tf" style="display:grid;gap:10px"><label for="ta"><b>你預測的輸出</b></label><textarea id="ta" rows="4" spellcheck="false" style="font-family:var(--mono)">${esc(R.src === L.code ? '' : R.src)}</textarea><button class="go" style="justify-self:start">對答案</button></form>`;
    $('#ta').oninput = e => { R.src = e.target.value; };
    $('#tf').onsubmit = e => { e.preventDefault(); if (R.solved) return; const v = norm($('#ta').value).split('\n').map(x => x.trim()).join('\n'); if (!v) return say('先寫下你的預測');
      const want = norm(L.answer).split('\n').map(x => x.trim()).join('\n'); if (v === want) return solved(L); const w = (L.wrong || []).find(x => new RegExp(x[0]).test(v)); const a = v.split('\n'), b = want.split('\n'), k = b.findIndex((x, i) => x !== a[i]);
      miss(w ? w[1] : 'output'); fb(`<h3>還差一點</h3><p>${w ? esc(w[2]) : a.length !== b.length ? '行數不對，數一數有幾個 \\n。' : '第 ' + (k + 1) + ' 行不對，再算一次。'}</p>`); };
  },
  trace(L) {
    $('#act').innerHTML = codeView(L.code) + `<form id="tf" style="display:grid;gap:12px"><div class="vars">${L.vars.map(v => `<label for="v-${v.n}">${v.n}<input id="v-${v.n}" autocomplete="off" inputmode="text"></label>`).join('')}</div><button class="go" style="justify-self:start">對答案</button></form>`;
    $('#tf').onsubmit = e => { e.preventDefault(); if (R.solved) return; const bad = L.vars.filter(v => { const i = $('#v-' + v.n), b = i.value.trim() !== v.a; i.classList.toggle('bad', b); return b; });
      if (!bad.length) return solved(L); const h = bad.map(v => [v, (v.w || {})[$('#v-' + v.n).value.trim()]]), w = h.find(x => x[1]);
      miss(w ? w[1][0] : 'other'); fb(`<h3>${bad.map(v => v.n).join('、')} 不對</h3>${h.filter(x => x[1]).map(x => `<p>${esc(x[1][1])}</p>`).join('') || '<p>從第一行重新追一次，每執行一行就更新一次石匣。</p>'}`); };
  },
  bug(L) {
    const r = CVM.run(L.code, opts(L, L.stdin));
    const head = r.error || r.warnings.length ? report(r).replace(/<details>[\s\S]*?<\/details>/g, '') : ''; const outp = r.phase !== 'compile' && r.out ? `<div class="cmp"><div>目前的輸出<pre>${esc(cut(r.out))}</pre></div></div>` : '';
    const edit = () => { $('#act').innerHTML = `${head}${outp}${editor()}<div class="row"><button class="go" id="sub">檢查</button><button class="alt" id="rs">還原</button></div>`; wire();
      $('#rs').onclick = () => { R.src = L.code; edit(); };
      $('#sub').onclick = () => { if (R.solved) return; const j = judge(L, R.src); if (j) { miss(j.tag); fb(j.h); } else { solved(L); } }; };
    if (R.picked) return edit();
    $('#act').innerHTML = head + outp + codeView(L.code, { pick: 1 });
    $$('[data-line]').forEach(b => b.onclick = () => { const n = +b.dataset.line;
      if (L.bad.includes(n)) { R.picked = true; edit(); fb(`<h3>就是第 ${n} 行${L.bad.length > 1 && L.type === 'bug' ? '這附近' : ''}</h3><p>直接在上面修改，然後按「檢查」。</p>`, 'info'); }
      else { const m = L.miss && L.miss[n]; miss(m ? m[0] : L.missTag); fb(`<h3>第 ${n} 行沒有問題</h3><p>${esc(m ? m[1] : '這一行是對的，再對照一次訊息。')}</p>`); } });
  },
  parsons(L) {
    const nReal = L.lines.length, T = k => R.frag[k];
    const draw = f => {
      const left = R.pool.filter(k => !R.order.includes(k));
      $('#act').innerHTML = `<div class="slate"><pre>${esc(L.pre)}</pre><ol class="frag" id="ans">${R.order.map((k, i) => `<li><button class="f" data-r="${i}" aria-label="移回：${esc(T(k).trim())}">${esc(T(k))}</button><button class="m" data-u="${i}" aria-label="上移" ${i ? '' : 'disabled'}>↑</button><button class="m" data-d="${i}" aria-label="下移" ${i < R.order.length - 1 ? '' : 'disabled'}>↓</button></li>`).join('') || '<li>點下面的碎片，依序放進來。</li>'}</ol><pre>${esc(L.post)}</pre></div><b>碎片</b><ul class="frag" id="pool">${left.map(k => `<li><button class="f" data-t="${k}">${esc(T(k))}</button></li>`).join('')}</ul><div class="row"><button class="go" id="sub">檢查</button></div>`;
      const mv = (i, j) => { [R.order[i], R.order[j]] = [R.order[j], R.order[i]]; draw(); };
      $$('[data-t]').forEach(b => b.onclick = () => { R.order.push(+b.dataset.t); draw(1); }); $$('[data-r]').forEach(b => b.onclick = () => { R.order.splice(+b.dataset.r, 1); draw(); });
      $$('[data-u]').forEach(b => b.onclick = () => mv(+b.dataset.u, +b.dataset.u - 1)); $$('[data-d]').forEach(b => b.onclick = () => mv(+b.dataset.d, +b.dataset.d + 1));
      if (f) { const n = $('#pool button') || $('#sub'); n.focus({ preventScroll: true }); }
      $('#sub').onclick = () => { if (R.solved) return; if (!R.order.length) return say('先放幾片碎片'); const bad = R.order.find(k => k >= nReal), ret = R.order.findIndex(k => /^\s*return 0;\s*$/.test(T(k)));
        if (bad !== undefined) { const fk = L.fake[bad - nReal]; miss(fk.tag); return fb(`<h3>有一片是假的</h3><p><code>${esc(fk.t)}</code></p><p>${esc(fk.why || '')}</p>`); }
        const j = judge(L, JUDGE.parsonsSrc(L, R.order.map(T))); if (j) { miss(['output', 'undeclared', 'uninit', undefined].includes(j.tag) ? 'order' : j.tag); fb(j.h); } else if (R.order.length < nReal) { miss('order'); fb(`<h3>輸出對了，還少 ${nReal - R.order.length} 片</h3><p>檢查有沒有漏掉的敘述，例如 return 0;</p>`); } else if (T(nReal - 1) === 'return 0;' && ret !== nReal - 1) { miss('order'); fb('<h3>return 的位置不對</h3><p>return 0; 會結束 main，它後面的程式都不會執行。</p>'); } else solved(L); };
    }; draw();
  },
  write(L) {
    $('#act').innerHTML = `${editor()}${L.stdin ? `<label for="in"><b>測試用的鍵盤輸入</b><input id="in" value="${esc(L.stdin)}" autocomplete="off" style="font-family:var(--mono)"></label>` : ''}<div class="row"><button class="alt" id="run">執行看看</button><button class="go" id="sub">交給師父</button></div><p style="font-size:14px;color:var(--mut)">「執行看看」不算次數。從外面貼上的字數會留在學習紀錄裡。${online() && !R.was ? '按「交給師父」之後，老師看得到你的程式，請不要在裡面寫姓名或學號。' : ''}</p>`; wire();
    $('#run').onclick = () => { const r = CVM.run(R.src, opts(L, $('#in') ? $('#in').value : '')); gutter(r.error ? r.error.line : 0); stepper(R.src, r);
      fb(r.error || r.warnings.length ? `<h3>${r.error ? (r.phase === 'compile' ? '編譯沒有通過' : '執行到一半停住了') : '可以執行，但有警告'}</h3>${report(r)}` : `<h3>執行完成</h3><div class="cmp"><div>輸出<pre>${esc(cut(r.out)) || '（沒有輸出）'}</pre></div></div>`, r.error ? '' : 'info'); };
    $('#sub').onclick = () => { if (R.solved) return; const src = R.src, j = judge(L, src); keepSrc(L.id, 0); if (j) { miss(j.tag); fb(j.h); $('#fb').scrollIntoView({ block: 'nearest' }); } else quiz(L, src); };
  }
};

/* ---------- 教師登入 ----------
   帳號密碼由 Google 後台核對，這裡只保管臨時鑰匙，關掉分頁就沒了。
   全班成績和標準答案都要拿鑰匙向後台要，網頁裡沒有。 */
const TKEY = 'stele-teacher'; let AUTH = null, ROWS = null, WEEK = null, cls = '', SOLS = null, lvSel = '', statCh = '', PR = { lv: '', who: '' };
const token = () => { try { return sessionStorage.getItem(TKEY) || ''; } catch (_) { return ''; } }, isSuper = () => !!AUTH && AUTH.role === 'super';
const forget = () => { AUTH = null; ROWS = null; WEEK = null; SOLS = null; cls = ''; one = ''; PR = { lv: '', who: '' }; try { sessionStorage.removeItem(TKEY); } catch (_) {} };
const signOut = () => { const t = token(); forget(); if (t) post({ v: 1, act: 'logout', t }).catch(() => {}); if (location.hash === '#teacher') loginPage(); else location.hash = 'teacher'; say('已登出'); };
const roleName = () => isSuper() ? '超級帳號' : '教師帳號';
/* 帶著鑰匙問後台。鑰匙過期就回登入畫面，連不上回傳 null */
async function staff(act, more) {
  let r; try { r = await post(Object.assign({ v: 1, act, t: token(), course: C.id }, more)); } catch (_) { return null; }
  if (r.error === 'login') { forget(); loginPage('登入已經過期，請再登入一次。'); return { ok: false, gone: true }; }
  return r;
}
/* 每個教師頁面都要先過這一關 */
async function gate(draw, needSuper) {
  R = null; const at = location.hash;
  if (!AUTH && token() && online()) {
    app.innerHTML = '<p class="boot">確認身分中…</p>'; let r = null; try { r = await post({ v: 1, act: 'me', t: token() }); } catch (_) {}
    if (location.hash !== at) return;
    if (!r) return loginPage('現在連不上後台，請檢查網路，再重新整理一次。'); if (r.ok) AUTH = { u: r.u, role: r.role }; else forget();
  }
  if (!AUTH) return loginPage();
  if (needSuper && !isSuper()) { location.hash = 'teacher'; return say('這一頁只有超級帳號能看'); }
  draw();
}
const LOGIN = { wrong: '帳號或密碼不對，或帳號已停用。', lock: '打錯太多次，這個帳號先鎖住 15 分鐘。急著用的話，請到試算表的「銘文師後台」選單，按「4. 重設教師密碼」。', none: '還沒有教師帳號。請到試算表的「銘文師後台」選單，按「3. 新增教師帳號」。', bad: 'Google 後台還是舊版，沒有登入功能。請照「使用說明」更新 Code.gs，再重新部署。', net: '現在連不上後台，請檢查網路再試一次。', busy: '後台忙線中，請過一下再試。' };
function loginPage(note) {
  R = null;
  app.innerHTML = `<div class="teach"><header class="top c2 on-dark"><div class="wrap"><button id="back">回遊戲</button><h1>教師登入</h1></div></header><div class="wrap">
  <form class="gate login" id="tl"><label for="tu">帳號</label><input id="tu" name="username" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="20" required><label for="tp">密碼</label><input id="tp" name="password" type="password" autocomplete="current-password" maxlength="64" required><label class="pick"><input type="checkbox" id="ts">顯示密碼</label>
  <p id="te" role="alert">${esc(online() ? note || '' : '還沒有設定後台網址，所以不能登入。設定方式寫在「使用說明」裡。')}</p><button class="go" id="tb" ${online() ? '' : 'disabled'}>登入</button><small>帳號由老師在試算表裡建立。忘記密碼時，也是在試算表重設。</small></form></div></div>`;
  $('#back').onclick = () => { location.hash = 'map'; };
  const eye = () => { $('#tp').type = $('#ts').checked ? 'text' : 'password'; }; $('#ts').onchange = eye;
  $('#tl').onsubmit = async e => {
    e.preventDefault(); const b = $('#tb'), at = location.hash; b.disabled = true; b.textContent = '登入中…'; $('#te').textContent = ''; $('#tp').type = 'password'; let r;
    try { r = await post({ v: 1, act: 'login', u: $('#tu').value, p: $('#tp').value }); } catch (_) { r = { error: 'net' }; }
    if (location.hash !== at || !$('#tl')) return;
    if (!r.ok) { b.disabled = false; b.textContent = '登入'; $('#te').textContent = LOGIN[r.error] || LOGIN.busy; $('#tp').value = ''; eye(); return $('#tp').focus(); }
    AUTH = { u: r.u, role: r.role }; try { sessionStorage.setItem(TKEY, r.t); } catch (_) {} route();
  };
}

/* ---------- 教師後台：全班成績 ---------- */
function weekText() {
  if (!WEEK || WEEK.plan === undefined) return ''; const bad = (WEEK.bad || []).length ? `<p style="color:var(--red);font-weight:700">「每週進度」第 ${esc(WEEK.bad.join('、'))} 列看不懂，這幾列沒有作用。日期請寫成 2027-03-01，關卡請寫成 5 或 5-4。</p>` : '';
  if (!WEEK.plan) return '<p>關卡沒有上鎖。要照每週進度開放，請到試算表的「銘文師後台」選單，按「5. 設定每週進度」。</p>';
  const w = weekly(WEEK.plan, WEEK.now); return `<p>關卡進度：<b>${w.all ? '全部開放' : w.upto ? '目前開放到 ' + esc(w.upto.id) : '還沒開放'}</b>${w.date ? `，${md(w.date).trim()} 開放到 ${esc(w.then.id)}` : ''}</p>${bad}`;
}
function teacher() {
  R = null;
  app.innerHTML = `<div class="teach"><header class="top c2 on-dark"><div class="wrap"><button id="back">回遊戲</button><h1>教師後台<small>${esc(C.title)}：看出誰卡在哪個觀念</small></h1><button id="tout">登出</button></div></header><div class="wrap">
  <section><p>目前登入：<b>${esc(AUTH.u)}</b>（${roleName()}）</p>${isSuper() ? '<div class="row"><button id="tlv">看每一關的內容</button><button class="alt" id="ted">關卡編輯器</button></div>' : ''}
  <div class="row"><button class="go" id="trf">更新成績</button><button class="alt" id="tone">看單一學生</button><span id="tcs"></span><span id="tst" role="status"></span></div><div id="twk">${weekText()}</div>
  ${COURSES.length > 1 ? `<div class="row"><b>切換課程</b>${COURSES.map(c => `<button class="alt" data-c="${esc(c.id)}" ${c.id === C.id ? 'disabled' : ''}>${esc(c.title)}</button>`).join('')}</div>` : ''}</section><div id="tr"></div></div></div>`;
  $('#back').onclick = () => { location.hash = 'map'; }; $('#tout').onclick = signOut; if (isSuper()) { $('#tlv').onclick = () => { location.hash = 'levels'; }; $('#ted').onclick = () => { location.hash = 'editor'; }; }
  $$('[data-c]').forEach(b => b.onclick = async () => { save(); if (await useCourse(b.dataset.c)) { ROWS = null; WEEK = null; SOLS = null; cls = ''; lvSel = ''; statCh = ''; one = ''; PR = { lv: '', who: '' }; load(); teacher(); } else say('找不到這門課的檔案'); });
  $('#trf').onclick = pull; $('#tone').onclick = () => { if (ROWS) openOne(roll(cls).some(x => x.id === one) ? one : ''); else openOne(''); };
  if (ROWS) classView(); else pull();
}
const took = r => { ROWS = r.rows; WEEK = { plan: r.plan, now: r.now, bad: r.bad, all: r.all }; };
async function pull() {
  const st = $('#tst'), cid = C.id; $('#trf').disabled = true; st.textContent = '讀取全班成績中…'; const r = await staff('class');
  if (!st.isConnected || (r && r.gone) || C.id !== cid) return; $('#trf').disabled = false;
  if (!r || !r.ok) { st.textContent = '讀取失敗，請再按一次「更新成績」。'; return; }
  took(r); $('#twk').innerHTML = weekText(); classView();
}
function classView() {
  const all = [...new Set([...ROWS, ...(WEEK.all || []).map(r => [0, r[1]])].map(r => r[1]))].sort(); if (!all.includes(cls)) cls = ''; const rs = cls ? ROWS.filter(r => r[1] === cls) : ROWS, last = rs.map(r => r[3]).sort().pop();
  $('#tcs').innerHTML = all.length > 1 ? `<select id="tcl" aria-label="班級"><option value="">全部班級</option>${all.map(x => `<option ${x === cls ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>` : '';
  if ($('#tcl')) $('#tcl').onchange = e => { cls = e.target.value; classView(); };
  $('#tst').textContent = rs.length ? `${rs.length} 位學生有紀錄，最後一筆在 ${last}` : '還沒有學生交成績。';
  analyse(rs);
}

/* ---------- 超級帳號：每一關的內容 ---------- */
function levelsPage() {
  R = null; if (!byId[lvSel]) lvSel = LEVELS[0].id;
  app.innerHTML = `<div class="teach"><header class="top c2 on-dark"><div class="wrap"><button id="back">回教師後台</button><h1>每一關的內容<small>${esc(C.title)}，共 ${LEVELS.length} 關</small></h1><button id="tout">登出</button></div></header>
  <div class="wrap edit peek"><nav aria-label="關卡清單">${CHAPTERS.map(h => `<b>${esc(h.id)}　${esc(h.name)}</b>${LEVELS.filter(l => l.ch === h.id).map(l => `<button data-l="${esc(l.id)}">${esc(l.id)}　${esc(l.title)}</button>`).join('')}`).join('')}</nav>
  <label class="pick2">選一關<select id="lvs">${CHAPTERS.map(h => `<optgroup label="${esc(h.id)} ${esc(h.name)}">${LEVELS.filter(l => l.ch === h.id).map(l => `<option value="${esc(l.id)}">${esc(l.id)}　${esc(l.title)}</option>`).join('')}</optgroup>`).join('')}</select></label><article id="lv" tabindex="-1"></article></div></div>`;
  $('#back').onclick = () => { location.hash = 'teacher'; }; $('#tout').onclick = signOut;
  $$('nav [data-l]').forEach(b => b.onclick = () => showLevel(b.dataset.l, 1)); $('#lvs').onchange = e => showLevel(e.target.value); showLevel(lvSel);
  const on = $('nav .on'); if (on) on.scrollIntoView({ block: 'nearest' }); scrollTo(0, 0);
  if (!SOLS) staff('answers').then(r => { if (r && r.gone) return; SOLS = r && r.ok ? r.sol : { fail: 1 }; if ($('#lv')) showLevel(lvSel); if (SOLS.fail) SOLS = null; });
}
function showLevel(id, up) {
  lvSel = id; const L = byId[id], i = LEVELS.indexOf(L), h = chOf(L), nx = LEVELS[i + 1], end = !nx || nx.ch !== L.ch ? (h.end || []).concat(nx ? [] : EPILOGUE) : [];
  $$('nav [data-l]').forEach(b => { b.classList.toggle('on', b.dataset.l === id); if (b.dataset.l === id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); $('#lvs').value = id;
  const sec = (t, x) => x ? `<section><h3>${t}</h3>${x}</section>` : '', ps = a => (a || []).map(x => `<p>${esc(x)}</p>`).join(''), pre = x => `<pre class="out">${esc(x)}</pre>`, tag = k => TAGS[k] ? `<small>（${esc(TAGS[k])}）</small>` : '', at = n => /^\d+(、\d+)*$/.test(n) ? `第 ${n} 行` : esc(n);
  const talk = rows => rows.length ? `<ul class="talk">${rows.map(r => `<li>${r[0] ? `<b>${r[0]}</b>　` : ''}${esc(r[1])}${tag(r[2])}</li>`).join('')}</ul>` : '';
  const sol = !SOLS ? '<p>讀取中…</p>' : SOLS.fail ? '<p>標準答案讀取失敗，重新整理再試一次。</p>' : Object.hasOwn(SOLS, id) ? codeView(SOLS[id]) : '<p>後台還沒有這一關的標準答案。把 <code>Answers.gs</code> 貼到 Apps Script 並重新部署，就會出現在這裡。</p>';
  const body = {
    predict: () => sec('程式', codeView(L.code || '')) + sec('選項', `<ul class="talk">${(L.choices || []).map(c => `<li class="${c.ok ? 'right' : ''}"><b>${c.ok ? '正確答案' : '錯誤選項'}</b>${pre(c.t)}${c.why ? esc(c.why) + tag(c.tag) : ''}</li>`).join('')}</ul>`),
    type: () => sec('程式', codeView(L.code || '')) + sec('正確答案', pre(L.answer || '')) + sec('答錯時的說明', talk((L.wrong || []).map(w => ['', w[2], w[1]]))),
    trace: () => sec('程式', codeView(L.code || '')) + sec('正確答案', `<ul class="talk">${(L.vars || []).map(v => `<li class="right"><b>${esc(v.n)} = ${esc(v.a)}</b></li>`).join('')}</ul>`) + sec('答錯時的說明', talk((L.vars || []).flatMap(v => Object.entries(v.w || {}).map(([x, w]) => [`${esc(v.n)} 填 ${esc(x)}`, w[1], w[0]])))),
    bug: () => sec('有錯的程式', codeView(L.code || '', { err: L.bad[0] })) + sec('出錯的地方', `<p>${at(L.bad.join('、'))}</p>`) + sec('修好之後（標準答案）', sol) + sec('點錯行時的說明', talk(Object.entries(L.miss || {}).map(([n, m]) => [at(n), m[1], m[0]]))),
    parsons: () => sec('正確順序', codeView(JUDGE.parsonsSrc(L, L.lines))) + sec('用不到的碎片', `<ul class="talk">${(L.fake || []).map(f => `<li>${pre(f.t.trim())}${esc(f.why || '')}${tag(f.tag)}</li>`).join('')}</ul>`),
    write: () => sec('給學生的起始程式', codeView(L.start || '')) + sec('輸出範例', L.show ? pre(L.show) : '') + sec('標準答案', sol) + sec('程式裡一定要有的寫法', talk((L.must || []).map(m => ['', m[1], m[2]])))
  }[L.type]();
  const tests = (L.tests || []).map((t, k) => `<li><b>第 ${k + 1} 組</b>${t.label ? '　' + esc(t.label) : ''}<div class="cmp">${t.in ? `<div>鍵盤輸入${pre(t.in)}</div>` : ''}${t.swap ? `<div>先改程式${pre(t.swap[0] + ' → ' + t.swap[1])}</div>` : ''}${Object.entries(t.files || (L.files && k ? L.files : {})).map(([n, x]) => fileBox(n, x)).join('')}<div>正確輸出${pre(t.out)}</div></div></li>`).join('');
  $('#lv').innerHTML = `<h2>${esc(L.id)}　${esc(L.title)}</h2><p>第 ${esc(h.id)} 章 ${esc(h.name)}　｜　${L.boss ? '首領關，' : ''}${TYPE[L.type]}　｜　${esc(L.concept || '')}</p>
  <div class="row"><button class="go" id="ltry">試玩這一關</button><button class="alt" id="lpre" ${i ? '' : 'disabled'}>上一關</button><button class="alt" id="lnex" ${nx ? '' : 'disabled'}>下一關</button></div>
  ${sec('劇情', ps(L.story))}${sec('題目', `<p><b>${esc(L.ask)}</b></p>` + (L.stdin ? `<p>鍵盤輸入：<code>${esc(L.stdin)}</code></p>` : '') + (L.args ? `<p>執行指令：<code>${esc(L.args.join(' '))}</code></p>` : '') + (L.files ? `<div class="cmp">${Object.entries(L.files).map(([n, t]) => fileBox(n, t)).join('')}</div>` : ''))}
  ${body}${sec('提示', (L.hints || []).length ? `<ol class="talk">${L.hints.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '<p>這一關沒有提示。</p>')}${sec('檢查用的測試', tests ? `<ul class="talk">${tests}</ul>` : '')}
  ${L.maxOps || L.noleak ? sec('其他限制', `<p>${[L.maxOps ? `步數上限 ${L.maxOps} 步` : '', L.noleak ? 'malloc 的記憶體必須全部 free' : ''].filter(Boolean).join('；')}</p>`) : ''}${sec(nx ? '這一章打完後的劇情' : '結局', ps(end))}`;
  $('#ltry').onclick = () => GAME.trial(C, id, 'levels'); $('#lpre').onclick = () => showLevel(LEVELS[i - 1].id, 1); $('#lnex').onclick = () => showLevel(nx.id, 1);
  if (up) { $('nav .on').scrollIntoView({ block: 'nearest' }); $('#lv').focus({ preventScroll: true }); scrollTo(0, 0); }
}
/* ---------- 落後名單 ----------
   下一週開始時，前面開放的關卡還沒做完就算落後。最後一週沒有下一週，給 7 天 */
const dueOn = (plan, l) => { const d = opening(plan, '', l); return d === 'later' ? '' : plan.map(p => p[0]).filter(x => x > d).sort()[0] || new Date(Date.parse(d) + 6048e5).toISOString().slice(0, 10); };
const passed = (o, l) => !!(o.lv[l.id] && o.lv[l.id].s), mid = a => { a = a.slice().sort((x, y) => x - y); const k = a.length >> 1; return !a.length ? 0 : a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; };
/* 已經過期限的關卡，和本週還在期限內的關卡 */
const duty = () => { const { plan, now } = WEEK, due = [], week = []; if (plan) LEVELS.forEach(l => { if (opening(plan, now, l)) return; const d = dueOn(plan, l); (d <= now ? due : week).push(l); }); return { due, week }; };
function behind(by, broken) {
  const { plan, all } = WEEK, { due, week } = duty(), seen = new Set(), last = Object.fromEntries(ROWS.map(r => ['_' + r[0], r[3]])), none = [], late = [], part = [];
  (all || ROWS.map(r => [r[0], r[1], r[4]])).forEach(([id, c, nick]) => {
    if (seen.has(id) || (cls && c !== cls)) return; seen.add(id); if (broken.has(id)) return;
    const o = by['_' + id], x = { id, c, nick, last: last['_' + id] || '' }; if (!o || !Object.keys(o.lv).length) return none.push(x);
    x.late = due.filter(l => !passed(o, l)).length; x.week = week.filter(l => passed(o, l)).length; x.at = LEVELS.find(l => !passed(o, l)); if (x.late) late.push(x); else if (x.week < week.length) part.push(x);
  });
  late.sort((a, b) => b.late - a.late || a.id.localeCompare(b.id)); const many = !cls && new Set([...late, ...part].map(x => x.c)).size > 1;
  const who = x => `<b>${lk(x.id)}</b>${x.nick ? '　' + esc(x.nick) : ''}`, at = x => x.at ? esc(x.at.id + ' ' + x.at.title) : '';
  const table = (a, k) => `<div class="scroll" tabindex="0" role="region" aria-label="${k}"><table class="list"><thead><tr><th scope="col">學生</th>${many ? '<th scope="col">班級</th>' : ''}${k === '落後名單' ? '<th scope="col">落後</th>' : ''}<th scope="col">停在</th><th scope="col">本週</th><th scope="col">最後儲存</th></tr></thead><tbody>${a.map(x => `<tr><th scope="row">${who(x)}</th>${many ? `<td>${esc(x.c)}</td>` : ''}${k === '落後名單' ? `<td class="bad">${x.late} 關</td>` : ''}<td>${at(x)}</td><td>${week.length ? x.week + '／' + week.length + ' 關' : '沒有新關卡'}</td><td>${esc(x.last)}</td></tr>`).join('')}</tbody></table></div>`;
  const html = `<section><h2>落後名單</h2>${!plan ? '<p>要先設定每週進度，才能判斷誰落後。請到試算表的「銘文師後台」選單，按「5. 設定每週進度」。</p>' : !due.length ? `<p>${week.length ? '第一批關卡還在期限內，目前沒有人落後。' : '還沒有開放任何關卡。'}</p>` : `<p>前幾週開放的關卡還沒做完，就會列在這裡。現在應該要做到 <b>${esc(due[due.length - 1].id)}</b>。</p>${late.length ? `<p><b>${late.length} 人落後</b></p>${table(late, '落後名單')}<div class="row"><button class="alt" id="tlate">複製落後名單</button></div>` : `<p><b>${seen.size > none.length ? '玩過的學生都有跟上。' : '還沒有學生開始玩。'}</b></p>`}`}
  ${part.length ? `<details><summary>沒有落後，但本週還沒做完（${part.length} 人）</summary>${table(part, '本週還沒做完')}</details>` : ''}
  ${none.length ? `<details ${plan && due.length ? 'open' : ''}><summary>還沒開始玩（${none.length} 人）</summary><p>沒有發出去的備用代碼也會列在這裡。到「代碼名單」把它的「啟用」改成「否」就不會出現，要發的時候再改回「是」。</p><ul class="codes">${none.map(x => `<li>${who(x)}${!cls && x.c ? `<small>${esc(x.c)}</small>` : ''}</li>`).join('')}</ul></details>` : ''}
  ${all ? '' : '<p class="bad">後台還是舊版，看不到還沒開始玩的學生。請照「使用說明」更新 Code.gs，再重新部署。</p>'}</section>`;
  return { html, size: seen.size, tsv: () => [['代碼', '名字', '班級', '落後幾關', '停在', '最後儲存'], ...late.map(x => [x.id, x.nick, x.c, x.late, x.at ? x.at.id + ' ' + x.at.title : '', x.last])] };
}
/* ---------- 每關統計 ----------
   至少 5 個人作答過才挑出來提醒，人太少時數字不準 */
function levelStats(st) {
  const rows = LEVELS.map(l => {
    const a = st.map(o => o.lv[l.id]).filter(v => v && v.a), n = a.length, m = {}; a.forEach(v => Object.keys(v.m).forEach(k => { if (k !== 'other') m[k] = (m[k] || 0) + 1; }));
    const x = { l, n, ok: a.filter(v => v.s).length, tries: mid(a.map(v => v.a)), hint: a.filter(v => v.h).length, min: mid(a.map(v => v.t)) / 60, tag: Object.entries(m).sort((p, q) => q[1] - p[1])[0], why: [], bad: 0 }; if (n < 5) return x;
    const pass = x.ok / n, hint = x.hint / n, lots = ['write', 'bug'].includes(l.type) ? 6 : 3;
    if (pass < .7) { x.why.push(`只有 ${pct(x.ok, n)} 通過`); x.bad += 1 + .7 - pass; } if (x.tries >= lots) { x.why.push(`通常要試 ${x.tries} 次`); x.bad += .6 + Math.min(1, x.tries / lots / 5); } if (hint >= .5) { x.why.push(`${pct(x.hint, n)} 的人看過提示`); x.bad += hint / 2; }
    return x; });
  const top = rows.filter(x => x.bad).sort((a, b) => b.bad - a.bad).slice(0, 6), chs = CHAPTERS.filter(c => rows.some(x => x.l.ch === c.id && x.n)); const has = c => chs.some(x => String(x.id) === String(c)), up = WEEK.plan ? weekly(WEEK.plan, WEEK.now).upto : null;
  if (!has(statCh)) statCh = String(up && has(up.ch) ? up.ch : chs.length ? chs[chs.length - 1].id : '');
  const table = () => `<table class="list"><thead><tr><th scope="col">關卡</th><th scope="col">作答</th><th scope="col">通過</th><th scope="col">嘗試</th><th scope="col">看提示</th><th scope="col">分鐘</th><th scope="col">最常答錯的觀念</th></tr></thead><tbody>${rows.filter(x => String(x.l.ch) === statCh).map(x => `<tr><th scope="row">${esc(x.l.id + ' ' + x.l.title)}</th>${x.n ? `<td>${x.n} 人</td><td ${x.n >= 5 && x.ok / x.n < .7 ? 'class="bad"' : ''}>${pct(x.ok, x.n)}</td><td>${x.tries} 次</td><td>${pct(x.hint, x.n)}</td><td>${x.min < .95 ? '不到 1' : Math.round(x.min)}</td><td>${x.tag ? `${esc(TAGS[x.tag[0]])}（${x.tag[1]} 人）` : ''}</td>` : '<td colspan="6">還沒有人作答</td>'}</tr>`).join('')}</tbody></table>`;
  return { html: `<section><h2>每關統計</h2><h3>先看這幾關</h3>${top.length ? `<ul class="care">${top.map(x => `<li><b>${esc(x.l.id + ' ' + x.l.title)}</b>　${x.why.join('，')}（${x.n} 人作答）${x.tag && x.tag[1] > 1 ? `。最常答錯：${esc(TAGS[x.tag[0]])}（${x.tag[1]} 人）` : ''}</li>`).join('')}</ul>` : `<p>${rows.some(x => x.n >= 5) ? '目前沒有特別卡的關卡。' : '至少 5 個人作答過的關卡，才會挑出來提醒。'}</p>`}
  <div class="row"><label for="tch"><b>看哪一章</b></label><select id="tch">${chs.map(c => `<option value="${esc(c.id)}" ${String(c.id) === statCh ? 'selected' : ''}>第 ${esc(c.id)} 章　${esc(c.name || c.title || '')}</option>`).join('')}</select></div><div class="scroll" id="tcht" tabindex="0" role="region" aria-label="每關統計">${table()}</div><p class="tip">嘗試和分鐘取中位數，也就是一半的人比它多、一半的人比它少。</p></section>`,
    wire: () => { $('#tch').onchange = e => { statCh = e.target.value; $('#tcht').innerHTML = table(); }; } };
}
/* ---------- 學生的程式 ----------
   親手刻題交給師父的程式。打開時會在老師的瀏覽器用同一組測試重新檢查，不看學生送來的紀錄 */
const recheck = (L, src) => {
  let j; try { j = JUDGE.evaluate(L, src); } catch (_) { return { text: '這份程式沒辦法檢查', more: '' }; }
  if (j.ok) return { ok: true, text: '', more: '' };
  const t = j.t.label || `第 ${j.i + 1} 組測試`, e = j.r && j.r.error;
  if (j.kind === 'error') return { text: j.r.phase === 'compile' ? '編譯沒有通過' : '執行到一半停住', more: `<p>${j.i ? esc(t) + '，' : ''}第 ${e.line} 行：${esc(e.zh)}</p>` };
  if (j.kind === 'out') return { text: '輸出不對', more: `<p>${esc(t)}${j.t.in ? `，輸入 <code>${esc(j.t.in)}</code>` : ''}</p>${compare(j.r.out, j.t.out).replace('你的輸出', '學生的輸出')}` };
  return { text: { swap: '沒有照題目宣告變數', must: '輸出對，但寫法不符', slow: '輸出對，但太花力氣', leak: '輸出對，但記憶體沒有歸還' }[j.kind], more: j.note ? `<p>${esc(j.note)}。</p>` : '' };
};
const levelNo = k => { const i = LEVELS.findIndex(l => l.id === k); return i < 0 ? 1e9 : i; }, levelName = k => byId[k] ? esc(k + ' ' + byId[k].title) : esc(k);
/* 列出程式並一份一份重新檢查。rec1 找出那一關的紀錄，title 決定標題寫學生還是關卡，none 是有過關卻沒有程式的，alive 回傳 false 就停下來 */
async function progCards(box, rows, rec1, title, none, unit, alive, see) {
  const only = rows.length === 1;
  box.innerHTML = `${rows.length ? '<p id="psum" role="status">重新檢查中…</p>' : ''}${none.length ? `<p>有過關紀錄，但沒有存到程式：${none.slice(0, 12).join('、')}${none.length > 12 ? ` 等 ${none.length} ${unit}` : ''}。可能是這個功能上線前過關的，或程式還沒補存。</p>` : ''}${rows.map((x, i) => { const v = rec1(x);
    return `<details data-i="${i}" ${only ? 'open' : ''}><summary><span>${title(x)}</span><em>檢查中…</em></summary><p>${esc(x[3])} 交出${v ? `，試了 ${v.a} 次，看提示 ${v.h} 次，貼上 ${v.p} 字${v.u < 0 ? '' : v.u ? '，說得出自己的程式' : '，<span class="bad">答不出自己程式的問題</span>'}` : ''}</p><div class="why"></div><b>交出的程式</b>${codeView(x[4])}<div class="row"><button class="alt" data-c="${i}">複製這份程式</button>${see ? `<button class="alt" data-one="${esc(x[0])}">看這位學生</button>` : ''}</div></details>`; }).join('')}`;
  box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => copy(rows[b.dataset.c][4]));
  let bad = 0;
  for (const [i, x] of rows.entries()) {      // 一份一份檢查，畫面才不會卡住
    await new Promise(ok => setTimeout(ok)); if (!alive()) return;
    const L = byId[x[1]], d = box.querySelector(`[data-i="${i}"]`), e = d.querySelector('em'); if (!L || L.type !== 'write') { e.textContent = L ? '這一關現在不是親手刻題，沒有檢查' : '課程裡已經沒有這一關，沒有檢查'; continue; }
    const c = recheck(L, x[4]), odd = x[2] && !c.ok; if (odd) bad++; e.className = odd ? 'bad' : c.ok && x[2] ? 'ok' : '';
    e.textContent = odd ? `紀錄是過關，但重新檢查沒通過：${c.text}` : x[2] ? '過關，重新檢查也通過' : c.ok ? '程式對了，還沒回答師父的問題' : `還沒過關：${c.text}`; d.querySelector('.why').innerHTML = c.more;
  }
  if (rows.length) { const p = box.querySelector('#psum'), k = rows.filter(x => x[2]).length; p.className = bad ? 'bad' : ''; p.textContent = bad ? `重新檢查完成，有 ${bad} 份紀錄是過關、但檢查沒通過。可能是題目後來改過，也可能是紀錄被動過，建議請他當面說明。` : k ? '重新檢查完成，過關的程式都通過測試。' : '重新檢查完成。'; }
}
function progView(st, by) {
  const ls = LEVELS.filter(l => l.type === 'write'), n = l => st.filter(o => o.lv[l.id] && o.lv[l.id].a).length, some = ls.filter(n), rec1 = (id, k) => ((by['_' + id] || { lv: {} }).lv[k]) || null; let turn = 0;
  if (!some.some(l => l.id === PR.lv)) PR.lv = ''; if (!st.some(o => o.id === PR.who)) PR.who = '';
  const name = id => `<b>${esc(id)}</b>${nickOf(id)}`;
  const html = `<section id="prog"><h2>學生的程式</h2>${!some.length ? '<p>還沒有人做到親手刻題。</p>' : `<p>這裡是親手刻題按「交給師父」的程式。還沒過關時只留最近一份，過關的那一份會一直留著，重玩也不會換掉。</p>
  <div class="row"><span class="duo"><label for="plv"><b>關卡</b></label><select id="plv"><option value="">全部關卡</option>${some.map(l => `<option value="${esc(l.id)}">${esc(l.id)}　${esc(l.title)}（${n(l)} 人）</option>`).join('')}</select></span><span class="duo"><label for="pst"><b>學生</b></label><select id="pst"><option value="">全部學生</option>${st.map(o => `<option value="${esc(o.id)}">${esc(o.id)}${nickOf(o.id)}</option>`).join('')}</select></span></div><p id="pmsg" role="status"></p><div id="pout"></div>`}</section>`;
  /* 有過關紀錄，卻沒有存到程式 */
  const lost = rows => { const has = new Set(rows.map(r => r[0] + ' ' + r[1])); return st.filter(o => !PR.who || o.id === PR.who).flatMap(o => ls.filter(l => (!PR.lv || l.id === PR.lv) && passed(o, l) && !has.has(o.id + ' ' + l.id)).map(l => PR.lv ? name(o.id) : levelName(l.id))); };
  async function show() {
    const me = ++turn, msg = $('#pmsg'), box = $('#pout'); box.innerHTML = ''; $('#plv').value = PR.lv; $('#pst').value = PR.who;
    if (!PR.lv && !PR.who) { msg.textContent = '選一關，看全班怎麼寫。選一位學生，看他寫過的每一關。'; return; }
    msg.textContent = '讀取程式中…'; const r = await staff('src', { lv: PR.lv, who: PR.who }); if (me !== turn || !msg.isConnected || (r && r.gone)) return;
    if (!r || !r.ok) { msg.textContent = r && r.error === 'bad' ? '後台還是舊版，沒有存學生的程式。請照「使用說明」更新 Code.gs，再重新部署。' : '讀取失敗。請檢查網路，再按上面的「更新成績」。'; return; }
    const ids = new Set(st.map(o => o.id)), rows = r.rows.filter(x => ids.has(x[0])).sort((a, b) => levelNo(a[1]) - levelNo(b[1]) || a[0].localeCompare(b[0], 'en', { numeric: true })), none = lost(rows);
    msg.textContent = !rows.length ? '沒有找到程式。' : `${rows.length} 份程式，其中 ${rows.filter(x => x[2]).length} 份過關。${rows.length === 1 ? '' : '點開就能看內容。'}`;
    progCards(box, rows, x => rec1(x[0], x[1]), x => (PR.who && !PR.lv ? `<b>${levelName(x[1])}</b>` : name(x[0])) + (PR.who || PR.lv ? '' : '　' + levelName(x[1])), none, PR.lv ? '人' : '關', () => me === turn && box.isConnected, 1);
  }
  return { html, wire: () => {
    if (some.length) { $('#plv').onchange = e => { PR.lv = e.target.value; show(); }; $('#pst').onchange = e => { PR.who = e.target.value; show(); }; show(); }
    $$('[data-see]').forEach(b => b.onclick = () => { [PR.who, PR.lv] = b.dataset.see.split(' '); show(); $('#prog').scrollIntoView({ block: 'start' }); $('#plv').focus({ preventScroll: true }); });
  } };
}
const pct = (a, b) => Math.round(a / b * 100) + '%', tsv = rows => rows.map(r => r.map(c => String(c).replace(/^[=+@-]/, "'$&").replace(/[\t\n]/g, ' ')).join('\t')).join('\n');
const nickOf = id => { const r = (ROWS || []).find(x => x[0] === id); return r && r[4] ? `　${esc(r[4])}` : ''; };
const worry = o => LEVELS.flatMap(l => { const v = o.lv[l.id], a = []; if (!v) return a; if (!v.s && v.a >= 5) a.push([`卡在 ${l.id} ${l.title}，試了 ${v.a} 次`, l.type === 'write' && l.id]); if (l.type === 'write' && v.s && v.p >= 40 && v.u === 0) a.push([`${l.id} 有貼上 ${v.p} 字，且答不出自己程式的問題。建議請他口頭說明`, l.id]); return a; });
function analyse(rs) {
  const by = {}, broken = new Set();
  const time = o => Object.values(o.lv).reduce((n, v) => n + v.t, 0);
  rs.forEach(r => { const o = dec(r[2]); if (o) by['_' + o.id] = o; else broken.add(r[0]); }); const lost = broken.size ? `<p style="color:var(--red);font-weight:700">有 ${broken.size} 位學生的資料讀不出來，已略過。</p>` : '';
  const st = Object.values(by).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true })), box = $('#tr');
  ROWS.forEach(r => { if (!by['_' + r[0]]) { const o = dec(r[2]); if (o) by['_' + o.id] = o; else broken.add(r[0]); } });      // 換過班的學生，也要找得到成績
  const bh = behind(by, broken), wire = () => { if ($('#tlate')) $('#tlate').onclick = () => copy(tsv(bh.tsv())); }; if (!st.length) { box.innerHTML = (lost ? `<section>${lost}</section>` : '') + bh.html; return wire(); }
  const med = mid(st.map(o => LEVELS.filter(l => passed(o, l)).length)), stat = levelStats(st);
  const tag = {}; st.forEach(o => { const seen = new Set(); Object.values(o.lv).forEach(v => Object.keys(v.m).forEach(k => seen.add(k))); seen.forEach(k => { tag[k] = (tag[k] || 0) + 1; }); });
  const top = Object.entries(tag).filter(x => x[0] !== 'other').sort((a, b) => b[1] - a[1]).slice(0, 8);
  const care = st.flatMap(o => worry(o).map(x => [o.id, ...x])), prog = progView(st, by);
  box.innerHTML = `<section>${lost}<div class="key3"><p><b>${st.length}</b>位學生玩過（名單有 ${bh.size} 組代碼）</p><p><b>${med}</b>關，全班通關數的中位數（共 ${LEVELS.length} 關）</p><p><b>${st.filter(o => passed(o, LEVELS[LEVELS.length - 1])).length}</b>位全部通關</p></div></section>${bh.html}
  <section><h2>下節課可以先補的觀念</h2><div class="bars">${top.map(([k, n]) => `<div>${esc(TAGS[k])}<span style="width:${n / st.length * 100}%"></span>${n} 人</div>`).join('') || '<p>還沒有答錯的紀錄。</p>'}</div></section>
  <section><h2>需要關心的學生</h2>${care.length ? `<ul class="care">${care.map(c => `<li><b>${lk(c[0])}${nickOf(c[0])}</b>　${esc(c[1])}${c[2] ? `　<button class="alt sm" data-see="${esc(c[0])} ${esc(c[2])}">看程式</button>` : ''}</li>`).join('')}</ul>` : '<p>目前沒有。</p>'}<p style="font-size:14px;color:var(--mut)">大量貼上程式只是提醒，不是作弊的證據。</p></section>
  ${prog.html}${stat.html}
  <section><h2>每人每關</h2><p>格子裡是嘗試次數。顏色越深代表拿到越多印，紅色是試過但還沒通過。</p><div class="scroll" tabindex="0" role="region" aria-label="每人每關"><table><thead><tr><th scope="col">代碼</th><th scope="col">分鐘</th>${LEVELS.map(l => `<th scope="col" title="${esc(l.title)}">${l.id}</th>`).join('')}</tr></thead><tbody>${st.map(o => `<tr><th scope="row">${lk(o.id)}${nickOf(o.id)}</th><td>${Math.round(time(o) / 60)}</td>${LEVELS.map(l => { const v = o.lv[l.id]; return `<td>${v && v.a ? `<i class="${v.s ? 's' + v.s : 'x'}" title="${esc(l.title)}">${v.a}</i>` : '<i></i>'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div><div class="row"><button class="alt" id="tsv">複製成表格（可貼進試算表）</button></div></section>`;
  wire(); stat.wire(); prog.wire();
  $('#tsv').onclick = () => { const rows = [['代碼', '開始日期', '關卡', '嘗試', '提示', '秒數', '印', '說得出自己的程式', '貼上字數', '迷思']]; st.forEach(o => LEVELS.forEach(l => { const v = o.lv[l.id]; if (v) rows.push([o.id, o.day, "'" + l.id, v.a, v.h, v.t, v.s, v.u < 0 ? '' : v.u, v.p, Object.entries(v.m).map(([k, n]) => TAGS[k] + '×' + n).join('；')]); })); copy(tsv(rows)); };
}

/* ---------- 單一學生 ----------
   代碼等於學生的密碼，所以不放進網址。重新整理之後要再選一次 */
let one = '', fromY = 0, oneTurn = 0;
const lk = id => `<button class="lk" data-one="${esc(id)}">${esc(id)}</button>`, openOne = id => { one = id; if (location.hash === '#student') { studentPage(); scrollTo(0, 0); } else { fromY = scrollY; location.hash = 'student'; } };
app.addEventListener('click', e => { const b = e.target.closest('[data-one]'); if (b && AUTH) openOne(b.dataset.one); });
const roll = c => { const m = new Map(); (WEEK.all || []).concat(ROWS.map(r => [r[0], r[1], r[4]])).forEach(([id, k, nick]) => { if (!m.has(id) && (!c || k === c)) m.set(id, { id, c: k, nick: nick || '' }); }); return [...m.values()].sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true })); };
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), short = t => t.slice(5, 10).split('-').map(Number).join('/') + t.slice(10);
async function studentPage() {
  R = null; const me = ++oneTurn, here = () => me === oneTurn && location.hash === '#student';
  if (!ROWS) {
    app.innerHTML = '<p class="boot">讀取全班成績中…</p>'; const r = await staff('class'); if (!here() || (r && r.gone)) return;
    if (!r || !r.ok) { app.innerHTML = '<div class="teach"><div class="wrap"><section><p>讀取失敗，請檢查網路。</p><div class="row"><button class="go" id="re">再試一次</button><button class="alt" id="back">回教師後台</button></div></section></div></div>'; $('#re').onclick = studentPage; $('#back').onclick = () => { location.hash = 'teacher'; }; return; }
    took(r);
  }
  const everyone = roll(''), me1 = everyone.find(x => x.id === one), list = roll(cls); if (me1 && !list.includes(me1) && !list.some(x => x.id === one)) list.unshift(me1); const k = list.findIndex(x => x.id === one), go = i => list[i] ? () => openOne(list[i].id) : null;
  app.innerHTML = `<div class="teach"><header class="top c2 on-dark"><div class="wrap"><button id="back">回教師後台</button><h1>${me1 ? esc(me1.nick || me1.id) : '單一學生'}<small>${me1 ? `代碼 ${esc(me1.id)}${me1.c ? '　' + esc(me1.c) : ''}` : esc(C.title)}</small></h1><button id="tout">登出</button></div></header><div class="wrap">
  <section><div class="row"><span class="duo"><label for="ost"><b>學生</b></label><select id="ost"><option value="">選一位學生</option>${list.map(x => `<option value="${esc(x.id)}">${esc(x.id)}${x.nick ? '　' + esc(x.nick) : ''}</option>`).join('')}</select></span><button class="alt" id="opre" ${k > 0 ? '' : 'disabled'}>上一位</button><button class="alt" id="onex" ${list[k + 1] ? '' : 'disabled'}>下一位</button><button class="alt" id="ore">更新</button></div>${cls ? `<p class="tip">目前只列出 ${esc(cls)} 的學生。</p>` : ''}</section><div id="obody"></div></div></div>`;
  $('#ost').value = me1 ? one : ''; $('#ost').onchange = e => { if (e.target.value) openOne(e.target.value); }; $('#opre').onclick = go(k - 1); $('#onex').onclick = go(k + 1); $('#ore').onclick = () => { ROWS = null; studentPage(); };
  $('#back').onclick = () => { location.hash = 'teacher'; }; $('#tout').onclick = signOut; if (!me1) return;
  const box = $('#obody'), row = ROWS.find(r => r[0] === one), o = row && dec(row[2]);
  if (!row || (o && !Object.keys(o.lv).length)) { box.innerHTML = '<section><h2>還沒開始玩</h2><p>這位學生還沒有任何紀錄。</p></section>'; return; }
  if (!o) { box.innerHTML = '<section><p class="bad">這位學生的資料讀不出來。</p><p>可能是「學生總覽」最右邊的「進度資料」被改過。這位學生在原本那台電腦再過一關，就會重新存一次。</p></section>'; return; }
  /* 和同班同學比。不到 5 個人時不比，數字不準 */
  const peers = ROWS.filter(r => r[1] === row[1]).map(r => dec(r[2])).filter(Boolean), many = peers.length >= 5, n = LEVELS.filter(l => passed(o, l)).length, { due, week } = duty(), late = due.filter(l => !passed(o, l)).length, at = LEVELS.find(l => !passed(o, l)), mins = Math.round(Object.values(o.lv).reduce((t, v) => t + v.t, 0) / 60), ideas = {};
  Object.entries(o.lv).forEach(([id, v]) => Object.entries(v.m).forEach(([t, c]) => { if (!c || !idea(t)) return; const x = ideas[t] = ideas[t] || { n: 0, ls: [] }; x.n += c; x.ls.push(id); }));
  const top = Object.entries(ideas).sort((a, b) => b[1].n - a[1].n).slice(0, 8), warn = worry(o), wrong = LEVELS.filter(l => passed(o, l) && missed(o.lv[l.id])).map(l => o.lv[l.id]), revd = wrong.filter(v => v.d), stop = at ? `目前停在 ${esc(at.id + ' ' + at.title)}。` : '';
  const state = `<p>${!at ? '<b>全部過關了。</b>' : !WEEK.plan ? stop : late ? `<b class="bad">落後 ${late} 關。</b>現在應該要做到 ${esc(due[due.length - 1].id)}，${stop}` : `<b>${due.length ? '有跟上進度。' : week.length ? '第一批關卡還在期限內。' : ''}</b>${stop}`}${at && week.length ? `本週的關卡做了 ${week.filter(l => passed(o, l)).length}／${week.length} 關。` : ''}</p>`, miss1 = Object.values(o.lv).reduce((t, v) => t + missed(v), 0);
  const med = l => { const a = peers.map(p => p.lv[l.id]).filter(v => v && v.a).map(v => v.a); return a.length >= 5 ? `<small>全班 ${mid(a)}</small>` : ''; };
  const chs = CHAPTERS.map(c => ({ c, ls: LEVELS.filter(l => l.ch === c.id) })).filter(x => x.ls.some(l => o.lv[l.id] || due.includes(l) || week.includes(l))), openCh = at && chs.some(x => x.c.id === at.ch) ? at.ch : chs.length ? chs[chs.length - 1].c.id : '';
  const when = l => { const v = o.lv[l.id], d = WEEK.plan ? dueOn(WEEK.plan, l) : ''; return v && v.s ? `<span data-when="${esc(l.id)}">讀取中…</span>` : d && d <= WEEK.now ? '<span class="bad">過了期限</span>' : ''; };
  const line = l => { const v = o.lv[l.id], sh = WEEK.plan && opening(WEEK.plan, WEEK.now, l); return `<tr><th scope="row">${esc(l.id + ' ' + l.title)}<small>${TYPE[l.type]}</small></th>${v && (v.a || v.s) ? `<td>${v.s ? seals(v.s) : '<span class="bad">還沒過</span>'}</td><td>${v.a} 次${med(l)}</td><td>${v.h ? v.h + ' 個' : '沒看'}</td><td>${v.t < 57 ? '不到 1' : Math.round(v.t / 60)}</td><td class="wide">${Object.entries(v.m).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([t, c]) => esc(TAGS[t]) + (c > 1 ? '×' + c : '')).join('、')}</td>` : `<td colspan="5">${v && v.t ? '打開過，還沒交答案' : sh ? '還沒開放' : '還沒做'}</td>`}<td>${when(l)}</td></tr>`; };
  box.innerHTML = `<section><div class="key3"><p><b>${n}</b>關過關（共 ${LEVELS.length} 關${many ? `，全班中位數 ${mid(peers.map(p => LEVELS.filter(l => passed(p, l)).length))}` : ''}）</p><p><b>${LEVELS.reduce((t, l) => t + (o.lv[l.id] ? o.lv[l.id].s : 0), 0)}</b>枚印${n ? `（這 ${n} 關最多拿 ${n * 3} 枚）` : ''}</p><p><b>${mins}</b>分鐘，花在關卡上的時間${many ? `（全班中位數 ${mid(peers.map(p => Math.round(Object.values(p.lv).reduce((t, v) => t + v.t, 0) / 60)))}）` : ''}</p></div>
  ${state}<p>${o.day ? `${esc(o.day)} 開始玩，` : ''}最後一次儲存是 ${esc(row[3])}。<span id="olast"></span></p></section>
  ${warn.length ? `<section><h2>要注意的地方</h2><ul class="care">${warn.map(x => `<li>${esc(x[0])}</li>`).join('')}</ul></section>` : ''}
  <section><h2>常答錯的觀念</h2>${top.length ? `<ul class="care">${top.map(([t, x]) => `<li><b>${esc(TAGS[t])}</b>　${x.n} 次，在 ${esc(x.ls.slice(0, 6).join('、'))}${x.ls.length > 6 ? ` 等 ${x.ls.length} 關` : ''}</li>`).join('')}</ul>` : `<p>${miss1 ? `答錯過 ${miss1} 次，但看不出是弄錯哪個觀念。可以看下面每一關的紀錄。` : '還沒有答錯的紀錄。'}</p>`}
  ${wrong.length ? `<p>錯題複習：答錯過、後來有過關的有 ${wrong.length} 關，${revd.length ? `複習過 ${revd.length} 關，其中 ${revd.filter(v => v.n >= 2).length} 關熟了。最後一次複習是 ${dayMd(Math.max(...revd.map(v => v.d)))}。` : '還沒有複習過。'}</p>` : ''}</section>
  <section id="olv"><h2>每一關</h2>${chs.map(({ c, ls }) => `<details ${c.id === openCh ? 'open' : ''}><summary>第 ${esc(c.id)} 章　${esc(c.name)}（${ls.filter(l => passed(o, l)).length}／${ls.length} 關）</summary><div class="scroll" tabindex="0" role="region" aria-label="第 ${esc(c.id)} 章的紀錄"><table class="list"><thead><tr><th scope="col">關卡</th><th scope="col">印</th><th scope="col">嘗試</th><th scope="col">提示</th><th scope="col">分鐘</th><th scope="col">答錯的觀念</th><th scope="col">第一次過關</th></tr></thead><tbody>${ls.map(line).join('')}</tbody></table></div></details>`).join('')}${chs.length < CHAPTERS.length ? '<p class="tip">還沒開放、也沒有紀錄的章節不列出來。</p>' : ''}</section>
  <section id="prog"><h2>寫過的程式</h2><p id="pmsg" role="status">讀取中…</p><div id="pout"></div></section>`;
  const r = await staff('student', { who: one }); if (!here() || (r && r.gone)) return; const msg = $('#pmsg');
  if (!r || !r.ok) { $$('[data-when]').forEach(e => { e.textContent = '讀不到'; }); msg.textContent = r && r.error === 'bad' ? '後台還是舊版，看不到過關時間和程式。請照「使用說明」更新 Code.gs，再重新部署。' : '過關時間和程式讀取失敗。請檢查網路，再按上面的「更新」。'; return; }
  const first = Object.fromEntries(r.dates.map(x => ['_' + x[0], x[1]])); let newest = '', where = null, tardy = 0;
  $$('[data-when]').forEach(e => { const l = byId[e.dataset.when], t = first['_' + l.id] || '', d = WEEK.plan ? dueOn(WEEK.plan, l) : '', x = t && d ? daysBetween(d, t.slice(0, 10)) + 1 : 0; if (t > newest) { newest = t; where = l; } if (x > 0) tardy++; e.innerHTML = t ? esc(short(t)) + (x > 0 ? `<small class="bad">晚 ${x} 天</small>` : '') : '沒有紀錄'; });
  if (where) $('#olast').textContent = `最近一次過關是 ${short(newest)} 的 ${where.id}。${tardy ? `有 ${tardy} 關超過期限才過關。` : ''}`;
  const rows = r.src.filter(x => x[0] === one).sort((a, b) => levelNo(a[1]) - levelNo(b[1])), has = new Set(rows.map(x => x[1])), none = LEVELS.filter(l => l.type === 'write' && passed(o, l) && !has.has(l.id)).map(l => esc(l.id + ' ' + l.title));
  msg.textContent = rows.length ? `${rows.length} 份程式，其中 ${rows.filter(x => x[2]).length} 份過關。點開就能看內容。` : none.length ? '沒有找到程式。' : '還沒有交出親手刻題的程式。';
  progCards($('#pout'), rows, k => o.lv[k[1]] || null, x => `<b>${levelName(x[1])}</b>`, none, '關', here);
}

/* ---------- 啟動 ---------- */
const loaded = {}; let waiting = null;
window.COURSE = c => { loaded[c.id] = c; waiting = c.id; };
const useCourse = id => new Promise(ok => { if (!COURSES.some(c => c.id === id)) return ok(false); if (loaded[id]) { setCourse(loaded[id]); return ok(true); }
  const e = document.createElement('script'); e.src = 'course-' + id + '.js'; e.onload = () => { if (!loaded[id]) return ok(false); setCourse(loaded[id]); ok(true); }; e.onerror = () => ok(false); document.head.append(e); });
/* 給關卡編輯器用 */
window.GAME = { app, esc, say, copy, codeView, course: () => C, loaded, setCourse, useCourse: async id => { const k = await useCourse(id); if (k) load(); return k; },
  trial: (course, id, to) => { if (!isSuper()) return; drill = null; sandbox = { C, S, to: to || 'editor' }; setCourse(course); S = blank(); S.id = '試玩'; play(id); scrollTo(0, 0); } };
setInterval(() => { if (R && !R.solved && !document.hidden && !R.was && !sandbox) { const q = rec(R.id); q.t++; if (q.t % 10 === 0) save(); if (q.t % 180 === 0) soon(5); } }, 1000);
addEventListener('pagehide', () => { save(); if (!sandbox && dirty() && navigator.sendBeacon) navigator.sendBeacon(URLS, JSON.stringify(parcel(enc(S), S.nameNew ? S.name : undefined))); });
addEventListener('online', () => soon(2));
/* ---------- 20 分鐘沒有動作就自動登出 ----------
   老師和學生都適用。同一台電腦開好幾個分頁時，有一個在用就算有動作 */
const LIMIT = 20 * 60e3, AKEY = 'stele-active', bar = document.createElement('div'); let acted = Date.now(), wrote = 0, pinged = Date.now(), spot = '';
bar.id = 'idle'; bar.setAttribute('role', 'alert'); document.body.append(bar);
const seenAt = () => { try { return +localStorage.getItem(AKEY) || 0; } catch (_) { return 0; } }, idle = () => Date.now() - Math.max(acted, seenAt()), signedIn = () => !!(S.id || AUTH || token());
const mark = () => { acted = Date.now(); if (bar.textContent) bar.textContent = ''; if (acted - wrote > 5000) { wrote = acted; try { localStorage.setItem(AKEY, acted); } catch (_) {} } };
const act = e => {
  if (e.type === 'pointermove') { const p = e.screenX + ',' + e.screenY; if (p === spot) return; spot = p; }      // 滑鼠沒動，只是畫面變了，不算
  if (signedIn() && idle() >= LIMIT) idleOut(); else mark();
};
['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'input'].forEach(n => addEventListener(n, act, { passive: true, capture: true }));
function tick() {
  if (!signedIn()) return; const t = idle(); if (t >= LIMIT) return idleOut();
  const s = LIMIT - t <= 60e3 ? '太久沒有動作，1 分鐘內會自動登出。動一下滑鼠或點一下畫面，就能繼續。' : ''; if (bar.textContent !== s) bar.textContent = s;
  if (AUTH && acted > pinged && Date.now() - pinged > 5 * 60e3) { pinged = Date.now(); post({ v: 1, act: 'me', t: token() }).then(r => { if (r.error === 'login' && AUTH) idleOut('登入已經過期，請再登入一次。'); }).catch(() => {}); }
}
setInterval(tick, 5000); document.addEventListener('visibilitychange', tick); addEventListener('focus', tick);
/* 沒送出的成績和寫到一半的程式，先留在這台電腦，輸入同一個代碼就會接回來 */
const seat = id => KEY + '@' + id;
function seatOut() {
  const late = dirty(), kept = late && (fails || !navigator.onLine) ? '還沒送出的進度留在這台電腦，下次在這裡輸入同一個代碼，就會補送。' : '進度有存好，輸入代碼就能接著玩。'; if (late || !online() || Object.keys(S.draft).length || Object.keys(S.src).length) try { localStorage.setItem(seat(S.id), JSON.stringify(S)); } catch (_) {}
  if (late) post(parcel(enc(S), S.nameNew ? S.name : undefined)).catch(() => {});
  clearTimeout(timer); fails = 0; S = blank(); try { localStorage.removeItem(KEY); } catch (_) {} return kept;
}
function unstash() {
  let x = null; try { x = JSON.parse(localStorage.getItem(seat(S.id))); localStorage.removeItem(seat(S.id)); } catch (_) {} if (!x || x.id !== S.id || !x.lv) return;
  Object.keys(x.lv).forEach(k => { S.lv[k] = better(S.lv[k], x.lv[k]); }); S.draft = x.draft || {}; S.src = x.src || {}; if (x.day < S.day) S.day = x.day;
  if (x.nameNew || S.plan === null) { S.name = x.name; S.nameNew = x.nameNew; } if (S.plan === null) { S.plan = x.plan; S.now = x.now; }
}
function idleOut(why) {
  if (sandbox) { setCourse(sandbox.C); S = sandbox.S; sandbox = null; } else if (location.hash === '#editor') EDITOR.save();
  const t = token(), kept = S.id && !why ? seatOut() : ''; forget(); if (t) post({ v: 1, act: 'logout', t }).catch(() => {});
  mark(); R = null; const note = why || '20 分鐘沒有動作，已經自動登出。';
  if (/^#(teacher|student|levels|editor)$/.test(location.hash)) loginPage(note); else if (S.id) map(); else start(note + kept); scrollTo(0, 0);
}

const route = () => { if (sandbox) { setCourse(sandbox.C); S = sandbox.S; sandbox = null; } R = null; const y = location.hash === '#teacher' ? fromY : 0; if (location.hash !== '#student') fromY = 0; if (location.hash === '#teacher') gate(teacher); else if (location.hash === '#student') gate(studentPage); else if (location.hash === '#levels') gate(levelsPage, 1); else if (location.hash === '#editor') gate(EDITOR.show, 1); else if (S.id) map(); else start(); scrollTo(0, y); };
addEventListener('hashchange', route);
const boot = async d => {
  const want = new URLSearchParams(location.search).get('course') || (d && d.cid) || COURSES[0].id;
  if (!await useCourse(want) && !await useCourse(COURSES[0].id)) { app.innerHTML = '<p class="boot">課程檔讀取失敗。請確認 courses.js 裡的課程代號，和 course-代號.js 的檔名一致，而且檔案內容沒有語法錯誤。</p>'; return; }
  document.title = C.title; load(); if (d && d.S && d.S.id) S = d.S;
  if (signedIn() && seenAt() && Date.now() - seenAt() >= LIMIT) return idleOut(); mark();
  if (d && d.R && byId[d.R.id] && !/teacher|student|editor|levels/.test(location.hash)) play(d.R.id, d.R); else route(); if (dirty()) soon(3);
};
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => sandbox ? { cid: sandbox.C.id, S: sandbox.S } : { cid: C && C.id, S, R });
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
