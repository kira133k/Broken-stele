/* 評分與檢查：遊戲和關卡編輯器共用。這個檔案不需要修改。 */
(function (root) {
'use strict';
const CVM = root.CVM || require('./cvm.js');
/* 共用的迷思標籤。課程可以在自己的檔案裡用 tags 增加新的。 */
const TAGS = {
  newline: '以為每個 printf 會自動換行', escape: '把 \\n 當成普通文字', link: '以為變數會跟著連動', assign: '指定的方向或順序弄反', uninit: '以為沒給值的變數會有值',
  intdiv: '以為整數除法會有小數', round: '以為整數除法會四捨五入', semicolon: '漏分號，或找錯行', fullwidth: '看不出全形符號', fmtchar: '%c 和 %d 分不清', base: '進位表示弄錯', prefix: '以為會自動印出 0 或 0x',
  octal: '不知道 0 開頭是八進位', hex: '十六進位換算錯', overflow: '不知道會溢位', quoteType: '單引號和雙引號分不清', type: '型態選錯', align: '靠左、靠右弄反', zero: '補零規則弄錯', trunc: '以為小數是直接截斷', precision: '小數位數弄錯',
  amp: 'scanf 漏了 &', scanret: '不懂 scanf 的回傳值', scanfail: '不懂讀取失敗後的狀態', scanfType: 'scanf 的 %f 和 %lf 分不清', leadingzero: '沒發現數字開頭的 0 會消失', format: '格式和資料對不上', order: '敘述順序錯誤',
  quote: '引號沒有成對', bracket: '括號沒有成對', undeclared: '變數沒宣告', spelling: '函式名稱拼錯', name: '變數命名規則', output: '輸出內容不符', hardcode: '把答案寫死', expr: '運算式不完整', include: '標頭檔問題',
  infinite: '迴圈停不下來', bounds: '陣列或記憶體超出範圍', pointer: '指標和值分不清', nullptr: '沒有檢查 NULL', dangling: '使用已經 free 的記憶體', free: 'free 用錯', leak: '忘記 free', recursion: '遞迴沒有停止條件', member: '結構成員用錯', array: '陣列用法錯誤', call: '函式呼叫錯誤', main: 'main 寫錯', file: '檔案沒開成功、沒關，或模式選錯', slow: '結果正確但效率不夠', other: '其他'
};
const norm = s => String(s).replace(/\r/g, '').replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
/* swap 用一般文字寫，空白多少都能對上 */
const loose = s => new RegExp((/^\w/.test(s) ? '\\b' : '') + (s.match(/\w+|[^\w\s]/g) || []).map(x => x.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')).join('\\s*') + (/\w$/.test(s) ? '\\b' : ''));
const swapSrc = (t, src) => t.swap ? src.replace(loose(t.swap[0]), () => t.swap[1]) : t.mutate ? src.replace(new RegExp(t.mutate[0]), () => t.mutate[1]) : src;

/* 通過回傳 {ok:true}；沒通過回傳原因 */
function evaluate(L, src) {
  let first = null;
  for (const [i, t] of (L.tests || []).entries()) {
    const s = swapSrc(t, src);
    if ((t.swap || t.mutate) && s === src) return { kind: 'swap', tag: 'hardcode', i, t, first };
    const r = CVM.run(s, { stdin: t.in, maxSteps: L.maxSteps, files: t.files || L.files, args: t.args || L.args }); if (!first) first = r;
    if (r.error) return { kind: 'error', tag: r.error.tag, i, t, r, first };
    if (norm(r.out) !== norm(t.out)) { const o = (L.outTag || []).find(x => new RegExp(x[0]).test(r.out)); return { kind: 'out', tag: o ? o[1] : i && (t.swap || t.mutate) ? 'hardcode' : r.warnings[0] ? r.warnings[0].tag : 'output', note: o && o[2], i, t, r, first }; }
    const over = r.warnings.find(w => w.tag === 'bounds'); if (over) return { kind: 'must', tag: 'bounds', note: '輸出剛好是對的，但第 ' + over.line + ' 行有問題：' + over.zh.replace(/。$/, ''), i, t, r, first };
    if (i === 0) for (const m of L.must || []) if (!new RegExp(m[0]).test(src)) return { kind: 'must', tag: m[2], note: m[1], i, t, r, first };
    if (L.maxOps && r.ops > L.maxOps) return { kind: 'slow', tag: 'slow', i, t, r, first };
    if (L.noleak && r.leaks) return { kind: 'leak', tag: 'leak', i, t, r, first };
  }
  return { ok: true, first };
}
const parsonsSrc = (L, lines) => [L.pre, ...lines.map(x => '    ' + x), L.post].join('\n');

/* 檢查一關有沒有出錯。sol 是標準答案（只用來檢查，不會存進課程檔） */
function validate(L, tags, sol) {
  const E = [], W = [], T = Object.assign({}, TAGS, tags), tg = t => { if (!Object.hasOwn(T, t)) E.push('迷思標籤「' + t + '」不存在'); };
  const need = (k, n) => { if (!L[k] || !String(L[k]).trim()) E.push('還沒有填' + n); };
  need('id', '關卡編號'); need('title', '標題'); need('ask', '題目說明');
  if (!(L.story || []).length) W.push('沒有劇情文字');
  const why = m => m === 'error' ? '執行錯誤' : m;
  if (['predict', 'type', 'trace'].includes(L.type)) {
    need('code', '程式碼'); if (E.length) return { E, W };
    const r = CVM.run(L.code, { stdin: L.stdin, files: L.files, args: L.args });
    if (r.error) E.push('程式第 ' + r.error.line + ' 行有錯：' + r.error.zh);
    r.warnings.forEach(w => W.push('第 ' + w.line + ' 行有警告：' + w.zh));
    if (!r.error && L.type === 'predict') {
      const c = L.choices || [], k = c.filter(x => x.ok);
      if (c.length < 2) E.push('至少要有兩個選項'); if (k.length !== 1) E.push('正確選項必須剛好一個');
      if (new Set(c.map(x => norm(x.t))).size !== c.length) E.push('有重複的選項');
      if (k.length === 1 && !L.noout && norm(k[0].t) !== norm(r.out)) E.push('標成正確的選項和實際輸出不同。實際輸出是：\n' + r.out);
      c.filter(x => !x.ok).forEach((x, i) => { if (!x.why) W.push('有錯誤選項沒有寫解釋'); if (x.tag) tg(x.tag); });
    }
    if (!r.error && L.type === 'type' && norm(L.answer || '') !== norm(r.out)) E.push('答案和實際輸出不同。實際輸出是：\n' + r.out);
    if (!r.error && L.type === 'trace') { if (!(L.vars || []).length) E.push('還沒有要追蹤的變數'); (L.vars || []).forEach(v => { const x = r.vars.find(q => q.name === v.n); if (!x) E.push('程式結束時找不到變數 ' + v.n); else if (x.val !== v.a) E.push('變數 ' + v.n + ' 最後是 ' + x.val + '，不是 ' + v.a); Object.values(v.w || {}).forEach(q => tg(q[0])); }); }
    (L.wrong || []).forEach(x => tg(x[1]));
  } else {
    if (!(L.tests || []).length) E.push('還沒有測試資料');
    (L.must || []).forEach(m => tg(m[2]));
    if (L.type === 'bug') { need('code', '有錯的程式碼'); if (!(L.bad || []).length) E.push('還沒有指定出錯的行號'); else if (L.bad.some(n => !(L.code || '').split('\n')[n - 1])) E.push('出錯的行號超出程式範圍，或指到空白行'); if (L.missTag) tg(L.missTag); if (!E.length && evaluate(L, L.code).ok) E.push('有錯的程式竟然通過了測試，這一關沒有錯可以抓'); }
    if (L.type === 'parsons') { if ((L.lines || []).length < 2) E.push('至少要有兩片碎片'); (L.fake || []).forEach(f => { if (f.tag) tg(f.tag); if ((L.lines || []).includes(f.t)) E.push('假碎片和真碎片一樣：' + f.t); }); if (!E.length) { const j = evaluate(L, parsonsSrc(L, L.lines)); if (!j.ok) E.push('照順序排好也沒有通過：' + (j.r && j.r.error ? j.r.error.zh : '輸出不符\n' + (j.r ? j.r.out : ''))); } }
    if (L.type === 'write' && !E.length && evaluate(L, L.start || '').ok) E.push('起始程式不用改就通過了');
    if (L.type !== 'parsons' && !E.length) { if (!sol) W.push('沒有提供標準答案，所以無法確認這一關解得開'); else { const j = evaluate(L, sol); if (!j.ok) E.push('標準答案沒有通過：' + (j.kind === 'error' ? j.r.error.zh : j.kind === 'out' ? '第 ' + (j.i + 1) + ' 組測試的輸出是\n' + j.r.out : j.kind === 'swap' ? '找不到要替換的文字「' + (j.t.swap || j.t.mutate)[0] + '」' : j.kind === 'slow' ? '用了 ' + j.r.ops + ' 步，超過上限 ' + L.maxOps : j.kind === 'leak' ? '有記憶體沒有 free' : j.note)); } }
  }
  return { E, W };
}

/* 把課程轉成好讀的檔案內容 */
const str = s => /\n/.test(s) ? '`' + s.replace(/[\\`]|\$\{/g, '\\$&') + '`' : JSON.stringify(s);
const ser = (v, d) => {
  const pad = '  '.repeat(d);
  if (typeof v === 'string') return str(v);
  if (Array.isArray(v)) { const f = v.map(x => ser(x, d + 1)), one = '[' + f.join(', ') + ']'; return one.length < 100 && !one.includes('\n') ? one : '[\n' + f.map(x => pad + '  ' + x).join(',\n') + '\n' + pad + ']'; }
  if (v && typeof v === 'object') { const f = Object.entries(v).filter(x => x[1] !== undefined).map(([k, x]) => (/^[A-Za-z_]\w*$/.test(k) ? k : JSON.stringify(k)) + ': ' + ser(x, d + 1)), one = '{ ' + f.join(', ') + ' }'; return one.length < 110 && !one.includes('\n') ? one : '{\n' + f.map(x => pad + '  ' + x).join(',\n') + '\n' + pad + '}'; }
  return JSON.stringify(v);
};
const emit = c => '/* 課程檔：' + String(c.title).replace(/\*\//g, '') + '。可以用遊戲裡的「關卡編輯器」修改，也可以直接改這個檔案。 */\nCOURSE(' + ser(c, 0) + ');\n';
root.JUDGE = { TAGS, norm, loose, swapSrc, evaluate, validate, parsonsSrc, emit };
if (typeof module !== 'undefined') module.exports = root.JUDGE;
})(typeof window !== 'undefined' ? window : globalThis);
