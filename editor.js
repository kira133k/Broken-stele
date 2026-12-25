/* 關卡編輯器：老師用表單新增或修改關卡，檢查後匯出課程檔。草稿只存在這個瀏覽器。 */
const EDITOR = (() => {
'use strict';
const TYPE = { predict: '預測：選出輸出', type: '預測：自己打出輸出', trace: '追蹤：填變數的值', bug: '抓錯：點出錯行並修好', parsons: '重排：排列碎片', write: '親手寫：寫出程式' };
const MINE = { all: ['id', 'ch', 'type', 'title', 'concept', 'story', 'ask', 'stdin', 'hints', 'boss'], predict: ['code', 'choices'], type: ['code', 'answer'], trace: ['code', 'vars'], bug: ['code', 'bad', 'tests'], parsons: ['pre', 'post', 'lines', 'fake', 'tests'], write: ['start', 'show', 'tests', 'maxOps', 'noleak'] };
const HEAD = '#include <stdio.h>\n\nint main()\n{\n', clone = x => JSON.parse(JSON.stringify(x));
let D = null, sel = 0, view = 'level', app, esc, say, res = '';
const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)], val = id => { const e = $('#' + id); return e ? e.value : ''; };
const key = id => 'editor-' + id;
const keep = () => { try { localStorage.setItem(key(D.course.id), JSON.stringify(D)); localStorage.setItem('editor-last', D.course.id); } catch (_) { say('草稿存不進瀏覽器，請先匯出'); } };
const draft = id => { try { const x = JSON.parse(localStorage.getItem(key(id))); return x && x.course && Array.isArray(x.course.levels) ? x : null; } catch (_) { return null; } };
const fresh = t => Object.assign({ type: t, title: '新關卡', concept: '', story: [], ask: '', hints: [] }, {
  predict: { code: HEAD + '    printf("Hi\\n");\n    return 0;\n}', choices: [{ t: 'Hi', ok: 1 }, { t: '', tag: 'output', why: '' }, { t: '', tag: 'output', why: '' }] },
  type: { code: HEAD + '    printf("%d\\n", 7 / 2);\n    return 0;\n}', answer: '3' }, trace: { code: HEAD + '    int n = 1;\n    n = n + 1;\n    return 0;\n}', vars: [{ n: 'n', a: '2', w: {} }] },
  bug: { code: HEAD + '    printf("Hi\\n")\n    return 0;\n}', bad: [5], missTag: 'other', tests: [{ out: 'Hi' }] },
  parsons: { pre: '#include <stdio.h>\n\nint main()\n{', post: '}', lines: ['int n = 3;', 'printf("%d\\n", n);', 'return 0;'], fake: [], tests: [{ out: '3' }] },
  write: { start: HEAD + '    \n    return 0;\n}', tests: [{ out: '' }] } }[t]);

/* 表單 */
const inp = (id, n, v, o = {}) => `<label for="${id}">${n}${o.h ? `<small>${o.h}</small>` : ''}<input id="${id}" value="${esc(v === undefined ? '' : v)}" autocomplete="off" ${o.num ? 'inputmode="numeric"' : ''}></label>`;
const txt = (id, n, v, o = {}) => `<label for="${id}">${n}${o.h ? `<small>${o.h}</small>` : ''}<textarea id="${id}" class="${o.m ? 'm' : ''}" rows="${Math.max(o.r || 2, String(v || '').split('\n').length)}" spellcheck="false">${esc(v || '')}</textarea></label>`;
const opt = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${esc(k)}" ${k === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('');
const tags = () => Object.assign({}, JUDGE.TAGS, D.course.tags), tagSel = (id, v) => `<label for="${id}">迷思標籤<select id="${id}">${opt(tags(), v || 'other')}</select></label>`;
const tests = (L, swap) => `<fieldset><legend>測試資料</legend>${(L.tests || []).map((t, i) => `<fieldset><legend>第 ${i + 1} 組</legend><div class="two">${txt('t-in' + i, '鍵盤輸入', t.in, { m: 1, r: 1 })}${txt('t-out' + i, '正確輸出', t.out, { m: 1, r: 1 })}</div>${i && swap ? `<div class="two">${inp('t-a' + i, '把程式裡的', t.swap && t.swap[0], { h: '用來抓寫死答案，可留空' })}${inp('t-b' + i, '換成', t.swap && t.swap[1], { h: '例如 i = 10 換成 i = 20' })}</div>` : ''}${i ? inp('t-l' + i, '失敗時的說明', t.label, { h: '例如：輸入換成 64' }) : ''}</fieldset>`).join('')}<div class="row"><button type="button" class="alt sm" data-do="addT">加一組</button><button type="button" class="alt sm" data-do="delT">刪掉最後一組</button>${swap ? '<button type="button" class="alt sm" data-do="fill">用標準答案產生正確輸出</button>' : '<button type="button" class="alt sm" data-do="fill">用上面的順序產生正確輸出</button>'}</div></fieldset>`;
const sol = L => txt('sol', '標準答案', D.sols[L.id], { m: 1, r: 8, h: '只用來檢查這一關解得開，不會放進課程檔，學生看不到。' });
const FORM = {
  predict: L => txt('code', '程式碼', L.code, { m: 1 }) + `<fieldset><legend>選項</legend>${(L.choices || []).map((c, i) => `<fieldset><legend>選項 ${i + 1}</legend><label class="pick"><input type="radio" name="ok" value="${i}" ${c.ok ? 'checked' : ''}>這是正確答案</label>${txt('c-t' + i, '內容', c.t, { m: 1, r: 1 })}<div class="two">${txt('c-w' + i, '選錯時的解釋', c.why, { r: 1 })}${tagSel('c-g' + i, c.tag)}</div></fieldset>`).join('')}<div class="row"><button type="button" class="alt sm" data-do="addC">加選項</button><button type="button" class="alt sm" data-do="delC">刪掉最後一個</button><button type="button" class="alt sm" data-do="run">把實際輸出填進正確答案</button></div></fieldset>`,
  type: L => txt('code', '程式碼', L.code, { m: 1 }) + txt('answer', '正確輸出', L.answer, { m: 1 }) + '<button type="button" class="alt sm" data-do="run">執行並填入</button>',
  trace: L => txt('code', '程式碼', L.code, { m: 1 }) + inp('vars', '要學生填的變數', (L.vars || []).map(v => v.n).join(', '), { h: '用逗號分開。答案會自動執行算出來。' }),
  bug: L => txt('code', '有錯的程式碼', L.code, { m: 1 }) + inp('bad', '出錯的行號', (L.bad || []).join(', '), { h: '用逗號分開，點到任何一行都算對' }) + sol(L) + tests(L, 1),
  parsons: L => txt('pre', '碎片上方固定的程式', L.pre, { m: 1 }) + txt('lines', '正確順序的碎片', (L.lines || []).join('\n'), { m: 1, h: '一行一片，照正確順序寫。遊戲會自動打亂。' }) + txt('post', '碎片下方固定的程式', L.post, { m: 1, r: 1 })
    + `<fieldset><legend>假碎片</legend>${(L.fake || []).map((f, i) => `<fieldset>${txt('f-t' + i, '內容', f.t, { m: 1, r: 1 })}<div class="two">${txt('f-w' + i, '選到時的解釋', f.why, { r: 1 })}${tagSel('f-g' + i, f.tag)}</div></fieldset>`).join('')}<div class="row"><button type="button" class="alt sm" data-do="addF">加假碎片</button><button type="button" class="alt sm" data-do="delF">刪掉最後一片</button></div></fieldset>` + tests(L),
  write: L => txt('start', '給學生的起始程式', L.start, { m: 1 }) + sol(L) + txt('show', '輸出範例', L.show, { m: 1, h: '可留空' }) + tests(L, 1) + `<fieldset><legend>效率（演算法課用）</legend><div class="two">${inp('maxOps', '步數上限', L.maxOps, { num: 1, h: '留空代表不限制。按「檢查」會告訴你標準答案用了幾步。' })}<label class="pick"><input type="checkbox" id="noleak" ${L.noleak ? 'checked' : ''}>malloc 的記憶體必須全部 free</label></div></fieldset>`
};
/* 把表單讀回關卡 */
function read() {
  const L = D.course.levels[sel]; if (view !== 'level' || !L || !$('#title')) return L;
  const ls = s => s.split('\n').map(x => x.trimEnd()).filter(x => x.trim()), nid = val('id').trim(), t = L.type, g = s => s.replace(/\r/g, '');
  if (nid && nid !== L.id && !D.course.levels.some(x => x !== L && x.id === nid)) { D.sols[nid] = D.sols[L.id]; delete D.sols[L.id]; L.id = nid; }
  L.ch = +val('ch') || L.ch; L.title = val('title').trim(); L.concept = val('concept').trim(); L.story = ls(val('story')); L.ask = val('ask').trim(); L.hints = ls(val('hints'));
  L.boss = $('#boss').checked ? 1 : undefined; L.stdin = g(val('stdin')) || undefined;
  if ($('#code')) L.code = g(val('code')); if ($('#sol')) D.sols[L.id] = g(val('sol'));
  if (t === 'predict') { const ok = +(($$('[name=ok]').find(x => x.checked) || {}).value || 0); L.choices = L.choices.map((c, i) => i === ok ? { t: g(val('c-t' + i)), ok: 1 } : { t: g(val('c-t' + i)), tag: val('c-g' + i), why: val('c-w' + i).trim() }); }
  if (t === 'type') L.answer = g(val('answer'));
  if (t === 'trace') { const r = CVM.run(L.code, { stdin: L.stdin }); L.vars = val('vars').split(/[,，\s]+/).filter(Boolean).map(n => { const o = (L.vars || []).find(v => v.n === n) || { n, w: {} }, x = r.vars.find(v => v.name === n); return { n, a: x && x.val !== null ? x.val : o.a || '', w: o.w || {} }; }); }
  if (t === 'bug') L.bad = val('bad').split(/[,，\s]+/).map(Number).filter(n => n > 0);
  if (t === 'parsons') { L.pre = g(val('pre')); L.post = g(val('post')); L.lines = ls(g(val('lines'))); L.fake = L.fake.map((f, i) => ({ t: g(val('f-t' + i)), tag: val('f-g' + i), why: val('f-w' + i).trim() })); }
  if (t === 'write') { L.start = g(val('start')); L.show = g(val('show')) || undefined; L.maxOps = +val('maxOps') || undefined; L.noleak = $('#noleak').checked ? 1 : undefined; }
  if (L.tests) L.tests = L.tests.map((q, i) => { const o = Object.assign({}, q, { in: g(val('t-in' + i)) || undefined, out: g(val('t-out' + i)) }); if ($('#t-a' + i)) { const a = val('t-a' + i).trim(); o.swap = a ? [a, val('t-b' + i).trim()] : undefined; } if ($('#t-l' + i)) o.label = val('t-l' + i).trim() || undefined; return o; });
  const mine = MINE.all.concat(MINE[t]); let adv;
  try { adv = JSON.parse(val('adv').trim() || '{}'); } catch (_) { say('進階設定不是正確的 JSON，沒有存進去'); adv = null; }
  if (adv && typeof adv === 'object' && !Array.isArray(adv)) { Object.keys(L).forEach(k => { if (!mine.includes(k)) delete L[k]; }); Object.entries(adv).forEach(([k, v]) => { if (!mine.includes(k)) L[k] = v; }); }
  keep(); return L;
}
function readCourse() {
  if (view !== 'course' || !$('#k-title')) return; const c = D.course;
  c.title = val('k-title').trim() || c.title; c.intro = val('k-intro').trim(); c.epilogue = val('k-end').split('\n').filter(x => x.trim());
  c.chapters = c.chapters.map((h, i) => ({ ...h, name: val('h-n' + i).trim(), topic: val('h-t' + i).trim(), slides: val('h-s' + i).trim(), golem: val('h-g' + i).trim(), look: +val('h-l' + i) }));
  const t = {}; val('k-tags').split('\n').forEach(x => { const m = /^\s*([A-Za-z]{1,20})\s*[=＝]\s*(.+)$/.exec(x); if (m) t[m[1]] = m[2].trim(); }); c.tags = t; keep();
}
const readAll = () => { read(); readCourse(); };

/* 自動登出前，把還沒存的表單收進草稿 */
const save = () => { if (D && app && $('.edit form')) readAll(); };
function show() {
  ({ app, esc, say } = GAME); const c = GAME.course(); let last = ''; try { last = localStorage.getItem('editor-last') || ''; } catch (_) {}
  if (!D) D = draft(last) || draft(c.id) || { course: clone(c), sols: {} };
  draw(); scrollTo(0, 0);
}
function open(c) { D = draft(c.id) || { course: clone(c), sols: {} }; sel = 0; view = 'level'; res = ''; keep(); draw(); }
function draw() {
  const c = D.course, L = c.levels[sel]; if (!L && view === 'level') view = c.levels.length ? (sel = 0, 'level') : 'course';
  app.innerHTML = `<div class="teach"><header class="top c2 on-dark"><div class="wrap"><button id="back">回教師後台</button><h1>關卡編輯器<small>${esc(c.title)}（${esc(c.id)}），草稿存在這個瀏覽器</small></h1></div></header>
  <div class="wrap edit"><nav aria-label="關卡清單"><button data-v="course" class="${view === 'course' ? 'on' : ''}">課程設定</button><button data-v="out" class="${view === 'out' ? 'on' : ''}">檢查並匯出</button>${c.chapters.map(h => `<b>${esc(h.name)}</b>${c.levels.map((l, i) => l.ch === h.id ? `<button data-i="${i}" class="${view === 'level' && i === sel ? 'on' : ''}">${esc(l.id)}　${esc(l.title)}</button>` : '').join('')}<select data-new="${h.id}" aria-label="在${esc(h.name)}新增關卡"><option value="">＋ 新增關卡</option>${opt(TYPE)}</select>`).join('')}</nav><div>${view === 'course' ? courseForm(c) : view === 'out' ? outForm(c) : levelForm(L)}</div></div></div>`;
  $('#back').onclick = () => { readAll(); location.hash = 'teacher'; };
  $$('[data-v]').forEach(b => b.onclick = () => { readAll(); view = b.dataset.v; res = ''; draw(); });
  $$('[data-i]').forEach(b => b.onclick = () => { readAll(); sel = +b.dataset.i; view = 'level'; res = ''; draw(); scrollTo(0, 0); });
  $$('[data-new]').forEach(b => b.onchange = () => { if (!b.value) return; readAll(); const ch = +b.dataset.new, ids = c.levels.filter(l => l.ch === ch).map(l => +String(l.id).split('-')[1] || 0), n = Object.assign({ id: ch + '-' + (Math.max(0, ...ids) + 1), ch }, fresh(b.value)), at = c.levels.reduce((k, l, i) => l.ch <= ch ? i + 1 : k, 0); c.levels.splice(at, 0, n); sel = at; view = 'level'; res = ''; keep(); draw(); scrollTo(0, 0); });
  $$('[data-do]').forEach(b => b.onclick = () => DO[b.dataset.do]()); $$('form').forEach(f => { f.onsubmit = e => e.preventDefault(); f.onchange = readAll; });
}
const levelForm = L => { const mine = MINE.all.concat(MINE[L.type]), adv = Object.fromEntries(Object.entries(L).filter(([k, v]) => !mine.includes(k) && v !== undefined));
  return `<form><h2>${TYPE[L.type]}</h2><div class="row"><button type="button" class="go" data-do="check">檢查這一關</button><button type="button" data-do="trial">試玩</button><button type="button" class="alt" data-do="up">往前移</button><button type="button" class="alt" data-do="down">往後移</button><button type="button" class="alt" data-do="dup">複製</button><button type="button" class="alt" data-do="del">刪除</button></div><div id="res" role="status">${res}</div>
  <div class="two">${inp('id', '關卡編號', L.id, { h: '開課後不要改，否則學生這一關的紀錄會對不上' })}<label for="ch">章節<small>學生會依序解鎖</small><select id="ch">${opt(Object.fromEntries(D.course.chapters.map(h => [h.id, h.name])), L.ch)}</select></label></div>
  <div class="two">${inp('title', '標題', L.title)}${inp('concept', '這一關教什麼', L.concept)}</div>${txt('story', '劇情', (L.story || []).join('\n'), { h: '一行一段，建議一到兩段' })}${txt('ask', '題目說明', L.ask)}${txt('stdin', '範例的鍵盤輸入', L.stdin, { m: 1, r: 1, h: '程式有用 scanf 才需要填' })}${FORM[L.type](L)}
  ${txt('hints', '提示', (L.hints || []).join('\n'), { h: '一行一個，越後面越具體' })}<label class="pick"><input type="checkbox" id="boss" ${L.boss ? 'checked' : ''}>這是章節最後的首領關</label>
  <details ${Object.keys(adv).length ? 'open' : ''}><summary style="cursor:pointer;min-height:44px;font-weight:700">進階設定（JSON，可以不填）</summary>${txt('adv', '其他欄位', Object.keys(adv).length ? JSON.stringify(adv, null, 2) : '', { m: 1, r: 4, h: '例如 must（程式裡必須出現的寫法）、wrong（特定錯誤答案的回饋）、miss（點錯行時的說明）。範例寫在「使用說明」裡。' })}</details></form>`; };
const courseForm = c => `<form><h2>課程設定</h2><div class="two">${inp('k-title', '課程名稱', c.title)}<label>課程代號<small>用在檔名和網址，建立後不能改</small><input value="${esc(c.id)}" disabled></label></div>${txt('k-intro', '入口的介紹', c.intro)}
  ${c.chapters.map((h, i) => `<fieldset><legend>第 ${i + 1} 章</legend><div class="two">${inp('h-n' + i, '名稱', h.name)}${inp('h-t' + i, '主題', h.topic)}${inp('h-s' + i, '對應教材', h.slides)}${inp('h-g' + i, '石偶名稱', h.golem)}<label for="h-l${i}">石偶造型<select id="h-l${i}">${opt({ 1: '守衛（綠）', 2: '量斗（藍）', 3: '號角（深青）' }, h.look || 1)}</select></label></div></fieldset>`).join('')}<button type="button" class="alt sm" data-do="addH">加一章</button>
  ${txt('k-tags', '這門課專用的迷思標籤', Object.entries(c.tags || {}).map(x => x.join('=')).join('\n'), { h: '一行一個，寫成 英文代號=說明。例如 boundary=迴圈邊界差一' })}${txt('k-end', '全部通關後的結語', (c.epilogue || []).join('\n'))}
  <fieldset><legend>開一門新課</legend><div class="two">${inp('n-id', '課程代號', '', { h: '小寫英文、數字和 -，例如 data-structure' })}${inp('n-title', '課程名稱', '')}</div><button type="button" class="sm" data-do="newC">建立</button></fieldset>
  <fieldset><legend>編輯別的課程</legend><div class="row">${COURSES.map(x => `<button type="button" class="alt sm" data-do="open:${esc(x.id)}">${esc(x.title)}</button>`).join('')}</div></fieldset><fieldset><legend>放棄草稿</legend><p>把這門課恢復成已上線的內容。你在這裡的修改會全部消失。</p><button type="button" class="alt sm" data-do="reset">放棄草稿</button></fieldset></form>`;
const outForm = c => { const r = c.levels.map(l => [l, JUDGE.validate(l, c.tags, D.sols[l.id])]), bad = r.filter(x => x[1].E.length), ids = c.levels.map(l => l.id), dup = ids.filter((x, i) => ids.indexOf(x) !== i), old = GAME.loaded[c.id], gone = old ? old.levels.filter(l => !ids.includes(l.id)) : [], isNew = !COURSES.some(x => x.id === c.id);
  return `<form><h2>檢查並匯出</h2><div class="res ${bad.length || dup.length || !c.levels.length ? '' : 'ok'}">${!c.levels.length ? '這門課還沒有關卡。' : dup.length ? '關卡編號重複：' + esc(dup.join('、')) : bad.length ? `${bad.length} 關有問題，修好再上線：\n` + bad.map(x => esc(x[0].id + ' ' + x[0].title + '：' + x[1].E[0])).join('\n') : `${c.levels.length} 關全部通過檢查。`}</div>
  ${gone.length ? `<p><b>注意：</b>已上線的 ${esc(gone.map(l => l.id).join('、'))} 不見了，學生這幾關的紀錄會無法顯示。</p>` : ''}
  <ol><li>下載課程檔，檔名是 <code>course-${esc(c.id)}.js</code>。</li><li>到 GitHub 的 repository，按 Add file → Upload files，拖進去覆蓋舊檔。</li>${isNew ? `<li>這是新課程，還要在 <code>courses.js</code> 加一行：<code>{ id: '${esc(c.id)}', title: '${esc(c.title)}' },</code></li><li>學生的網址後面加上 <code>?course=${esc(c.id)}</code>。</li>` : ''}</ol>
  <div class="row"><button type="button" class="go" data-do="down2">下載課程檔</button><button type="button" class="alt" data-do="copyF">複製檔案內容</button></div><p style="font-size:14px;color:var(--mut)">在 claude.ai 上開啟時不能下載，請用複製。</p><textarea class="m" id="file" readonly rows="14" style="height:320px" aria-label="課程檔內容">${esc(JUDGE.emit(c))}</textarea></form>`; };

const act = f => { read(); f(D.course.levels[sel]); keep(); const y = scrollY; draw(); scrollTo(0, y); };
const DO = new Proxy({
  check: () => act(L => { const v = JUDGE.validate(L, D.course.tags, D.sols[L.id]), s = D.sols[L.id] && L.type === 'write' ? JUDGE.evaluate(L, D.sols[L.id]) : null, o = s && s.first && !s.first.error ? `\n標準答案用了約 ${s.first.ops} 步。` : '';
    res = v.E.length ? `<div class="res"><b>還不能用</b>\n${v.E.map(esc).join('\n')}</div>` : `<div class="res ok"><b>這一關可以用</b>${v.W.length ? '\n提醒：' + v.W.map(esc).join('\n') : ''}${o}</div>`; }),
  trial: () => { read(); GAME.trial(clone(D.course), D.course.levels[sel].id); },
  up: () => mv(-1), down: () => mv(1),
  dup: () => act(L => { const n = clone(L), k = D.course.levels.filter(l => l.ch === L.ch).map(l => +String(l.id).split('-')[1] || 0); n.id = L.ch + '-' + (Math.max(...k) + 1); n.title += '（複製）'; D.sols[n.id] = D.sols[L.id]; D.course.levels.splice(++sel, 0, n); res = ''; }),
  del: () => { read(); if (!D.sure) { D.sure = 1; res = '<div class="res">再按一次「刪除」就會刪掉這一關。</div>'; draw(); D.sure = 1; setTimeout(() => { if (D) delete D.sure; }, 5000); return; } delete D.sure; const L = D.course.levels.splice(sel, 1)[0]; delete D.sols[L.id]; sel = Math.max(0, sel - 1); res = ''; keep(); draw(); },
  run: () => act(L => { const r = CVM.run(L.code, { stdin: L.stdin }); if (r.error) { res = `<div class="res">第 ${r.error.line} 行：${esc(r.error.zh)}</div>`; return; } if (L.type === 'type') L.answer = JUDGE.norm(r.out); else (L.choices.find(c => c.ok) || L.choices[0]).t = JUDGE.norm(r.out); }),
  fill: () => act(L => { const s = L.type === 'parsons' ? JUDGE.parsonsSrc(L, L.lines) : D.sols[L.id]; if (!s) { say('先填標準答案'); return; } L.tests.forEach(t => { const r = CVM.run(JUDGE.swapSrc(t, s), { stdin: t.in, maxSteps: L.maxSteps }); if (r.error) res = `<div class="res">標準答案第 ${r.error.line} 行：${esc(r.error.zh)}</div>`; else t.out = r.out; }); }),
  addT: () => act(L => { L.tests.push({ out: '' }); }), delT: () => act(L => { if (L.tests.length > 1) L.tests.pop(); }), addC: () => act(L => { L.choices.push({ t: '', tag: 'other', why: '' }); }), delC: () => act(L => { if (L.choices.length > 2) L.choices.pop(); }), addF: () => act(L => { L.fake.push({ t: '', tag: 'other', why: '' }); }), delF: () => act(L => { L.fake.pop(); }),
  addH: () => { readCourse(); const c = D.course; c.chapters.push({ id: Math.max(0, ...c.chapters.map(h => h.id)) + 1, name: '新章節', topic: '', slides: '', golem: '石偶', look: c.chapters.length % 3 + 1 }); keep(); draw(); },
  newC: () => { const id = val('n-id').trim(), t = val('n-title').trim(); if (!/^[a-z0-9][a-z0-9-]{1,28}$/.test(id)) return say('代號只能用小寫英文、數字和 -'); if (!t) return say('先填課程名稱'); if (COURSES.some(c => c.id === id) || draft(id)) return say('這個代號已經用過了'); readCourse(); open({ id, title: t, intro: '', chapters: [{ id: 1, name: '第一章', topic: '', slides: '', golem: '石偶', look: 1 }], levels: [], tags: {}, epilogue: [] }); view = 'course'; draw(); say('新課程建立好了'); },
  reset: async () => { const id = D.course.id; if (!D.sure) { D.sure = 1; return say('再按一次就會放棄草稿'); } try { localStorage.removeItem(key(id)); } catch (_) {} const k = COURSES.some(c => c.id === id) && await GAME.useCourse(id); D = { course: clone(k ? GAME.course() : (await GAME.useCourse(COURSES[0].id), GAME.course())), sols: {} }; sel = 0; draw(); say('已恢復成上線的內容'); },
  down2: () => { const u = URL.createObjectURL(new Blob([$('#file').value], { type: 'text/javascript' })), a = document.createElement('a'); a.href = u; a.download = 'course-' + D.course.id + '.js'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); },
  copyF: () => GAME.copy($('#file').value, $('#file'))
}, { get: (o, k) => o[k] || (String(k).startsWith('open:') ? async () => { readAll(); if (await GAME.useCourse(k.slice(5))) open(GAME.course()); else say('找不到這門課的檔案'); } : () => {}) });
const mv = d => act(() => { const a = D.course.levels, j = sel + d; if (!a[j]) return; [a[sel], a[j]] = [a[j], a[sel]]; sel = j; });
return { show, save };
})();
