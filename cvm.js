/* 教學用 C 直譯器：在瀏覽器裡執行 C 的子集，並記錄每一步的變數與輸出。
   用法：CVM.run(原始碼, {stdin: "輸入內容"})
   型態大小依照 Windows（Dev-C++）：char 1、short 2、int 4、long 4、float 4、double 8、指標 8。 */
(function (root) {
'use strict';

class CErr extends Error {
  constructor(line, en, zh, tag) { super(en); this.line = line; this.en = en; this.zh = zh; this.tag = tag; }
}
class Exit { constructor(v) { this.v = v; } }
class Ret { constructor(v) { this.v = v; } }
const BRK = { brk: 1 }, CNT = { cnt: 1 };

/* ---------- 型態 ---------- */
const I = (size, uns, name) => ({ k: 'int', size, uns: !!uns, name });
const T = {
  char: I(1, 0, 'char'), uchar: I(1, 1, 'unsigned char'), short: I(2, 0, 'short'), ushort: I(2, 1, 'unsigned short'),
  int: I(4, 0, 'int'), uint: I(4, 1, 'unsigned int'), long: I(4, 0, 'long'), ulong: I(4, 1, 'unsigned long'),
  float: { k: 'flt', size: 4, name: 'float' }, double: { k: 'flt', size: 8, name: 'double' }, void: { k: 'void', size: 1, name: 'void' }
};
T.file = { k: 'struct', size: 8, align: 8, fields: [], name: 'FILE' };
const ptr = to => ({ k: 'ptr', size: 8, to, name: to.name + ' *' });
const arr = (of, n) => ({ k: 'arr', of, n, size: of.size * n, name: of.name + ' [' + n + ']' });
const alignOf = t => t.k === 'arr' ? alignOf(t.of) : t.k === 'struct' ? t.align : t.size;
const isNum = t => t.k === 'int' || t.k === 'flt';

const KW = new Set('auto break case char const continue default do double else enum extern float for goto if int long register return short signed sizeof static struct switch typedef union unsigned void volatile while'.split(' '));
const TYPEKW = new Set('char const double float int long short signed unsigned void volatile auto register static extern struct union enum'.split(' '));
const LIB = {
  printf: 'stdio.h', scanf: 'stdio.h', puts: 'stdio.h', putchar: 'stdio.h', getchar: 'stdio.h', gets: 'stdio.h', fgets: 'stdio.h',
  system: 'stdlib.h', rand: 'stdlib.h', srand: 'stdlib.h', exit: 'stdlib.h', malloc: 'stdlib.h', calloc: 'stdlib.h', free: 'stdlib.h', abs: 'stdlib.h', atoi: 'stdlib.h', time: 'time.h',
  strlen: 'string.h', strcpy: 'string.h', strcat: 'string.h', strcmp: 'string.h', sqrt: 'math.h', pow: 'math.h', fabs: 'math.h', floor: 'math.h', ceil: 'math.h',
  strncpy: 'string.h', strncat: 'string.h', strncmp: 'string.h', strchr: 'string.h', strstr: 'string.h', stricmp: 'string.h', atof: 'stdlib.h',
  toupper: 'ctype.h', tolower: 'ctype.h', isdigit: 'ctype.h', isalpha: 'ctype.h', isalnum: 'ctype.h', isupper: 'ctype.h', islower: 'ctype.h', isspace: 'ctype.h', ispunct: 'ctype.h',
  fopen: 'stdio.h', fclose: 'stdio.h', fprintf: 'stdio.h', fscanf: 'stdio.h', fgetc: 'stdio.h', getc: 'stdio.h', fputc: 'stdio.h', putc: 'stdio.h', fputs: 'stdio.h', feof: 'stdio.h',
  rewind: 'stdio.h', fseek: 'stdio.h', ftell: 'stdio.h', fread: 'stdio.h', fwrite: 'stdio.h', remove: 'stdio.h', fflush: 'stdio.h'
};
const ESC = { n: 10, t: 9, r: 13, a: 7, b: 8, f: 12, v: 11, '\\': 92, "'": 39, '"': 34, '?': 63 };
const OPS = ['<<=', '>>=', '...', '++', '--', '->', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '&', '|', '^', '~', '?', ':', ';', ',', '(', ')', '{', '}', '[', ']', '.'];
const utf8 = s => Array.from(new TextEncoder().encode(s));

/* ---------- 詞法 ---------- */
function lex(src) {
  const toks = [], macros = {}, incs = new Set();
  let i = 0, line = 1, bol = true;
  const readEsc = q => {           // 位於反斜線之後
    const c = src[i];
    if (c === 'x') { i++; let h = ''; while (/[0-9a-fA-F]/.test(src[i] || '')) h += src[i++]; return parseInt(h || '0', 16) & 255; }
    if (/[0-7]/.test(c)) { let o = ''; while (o.length < 3 && /[0-7]/.test(src[i] || '')) o += src[i++]; return parseInt(o, 8) & 255; }
    i++;
    return c in ESC ? ESC[c] : c.charCodeAt(0) & 255;
  };
  const one = out => {
    const c = src[i];
    if (c === '\n') { line++; i++; bol = true; return; }
    if (/\s/.test(c) && c !== '\u3000') { i++; return; }
    if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; return; }
    if (c === '/' && src[i + 1] === '*') {
      const s = line; i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; }
      if (i >= src.length) throw new CErr(s, 'unterminated comment', '註解 /* 沒有用 */ 結尾，後面的程式全被當成註解了。', 'comment');
      i += 2; return;
    }
    if (c === '#' && bol) return directive();
    bol = false;
    const L = line;
    if (/[A-Za-z_]/.test(c)) {
      let s = ''; while (/\w/.test(src[i] || '')) s += src[i++];
      out.push({ k: KW.has(s) ? 'kw' : 'id', v: s, line: L }); return;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) { out.push(number(L)); return; }
    if (c === '"') {
      i++; const b = [];
      while (src[i] !== '"') {
        if (i >= src.length || src[i] === '\n') throw new CErr(L, 'missing terminating " character', '字串少了結尾的雙引號 "。', 'quote');
        if (src[i] === '\\') { i++; if (src[i] === '\n') { i++; line++; continue; } b.push(readEsc()); }
        else { const ch = String.fromCodePoint(src.codePointAt(i)); i += ch.length; b.push(...utf8(ch)); }
      }
      i++;
      const p = out[out.length - 1];
      if (p && p.k === 'str') p.v = p.v.concat(b); else out.push({ k: 'str', v: b, line: L });
      return;
    }
    if (c === "'") {
      i++; let v = 0, n = 0;
      while (src[i] !== "'") {
        if (i >= src.length || src[i] === '\n') throw new CErr(L, "missing terminating ' character", "字元少了結尾的單引號 '。", 'quote');
        if (src[i] === '\\') { i++; v = readEsc(); n++; }
        else { const ch = String.fromCodePoint(src.codePointAt(i)); i += ch.length; for (const x of utf8(ch)) { v = x; n++; } }
      }
      i++;
      if (!n) throw new CErr(L, 'empty character constant', '單引號裡沒有字元。', 'quote');
      out.push({ k: 'chr', v: v << 24 >> 24, line: L, multi: n > 1 }); return;
    }
    for (const o of OPS) if (src.startsWith(o, i)) { i += o.length; out.push({ k: 'op', v: o, line: L }); return; }
    const ch = String.fromCodePoint(src.codePointAt(i));
    if (ch.codePointAt(0) > 127) {
      const oct = utf8(ch).map(b => "'\\" + b.toString(8) + "'")[0];
      throw new CErr(L, 'stray ' + oct + ' in program', '程式裡混進了全形符號「' + (ch === '\u3000' ? '全形空白' : ch) + '」。C 只認得半形，請切到英文輸入法重打。', 'fullwidth');
    }
    throw new CErr(L, "stray '" + ch + "' in program", '「' + ch + '」不是 C 語言認得的符號。', 'stray');
  };
  const number = L => {
    let m = /^0[xX][0-9a-fA-F]+/.exec(src.slice(i, i + 40));
    const suf = () => { let s = ''; while (/[uUlLfF]/.test(src[i] || '')) s += src[i++].toLowerCase(); return s; };
    const tail = () => { if (/[A-Za-z_]/.test(src[i] || '')) throw new CErr(L, 'invalid suffix on integer constant', '數字後面直接接了文字。變數名稱不能用數字開頭。', 'name'); };
    if (m) { i += m[0].length; const s = suf(); tail(); return { k: 'num', v: Number(m[0]), t: s.includes('u') || Number(m[0]) > 2147483647 ? T.uint : T.int, line: L }; }
    m = /^(\d+\.\d*|\.\d+|\d+)([eE][+-]?\d+)?/.exec(src.slice(i, i + 80));
    i += m[0].length;
    if (/[.eE]/.test(m[0])) { const s = suf(); tail(); return { k: 'num', v: s.includes('f') ? Math.fround(+m[0]) : +m[0], t: s.includes('f') ? T.float : T.double, line: L }; }
    const s = suf(); tail();
    let v;
    if (m[0].length > 1 && m[0][0] === '0') {
      const bad = /[89]/.exec(m[0]);
      if (bad) throw new CErr(L, 'invalid digit "' + bad[0] + '" in octal constant', '0 開頭的數字是八進位，只能用 0～7，不能出現 ' + bad[0] + '。', 'octal');
      v = parseInt(m[0], 8);
    } else v = +m[0];
    return { k: 'num', v, t: s.includes('u') || v > 2147483647 ? T.uint : s.includes('l') ? T.long : T.int, line: L };
  };
  const directive = () => {
    const L = line; let s = '';
    while (i < src.length && src[i] !== '\n') s += src[i++];
    let m;
    if ((m = /^#\s*include\s*(?:<([^>]+)>|"([^"]+)")/.exec(s))) {
      const f = (m[1] || m[2]).trim();
      if (!['stdio.h', 'stdlib.h', 'string.h', 'math.h', 'time.h', 'ctype.h', 'conio.h', 'limits.h'].includes(f))
        throw new CErr(L, f + ': No such file or directory', '找不到標頭檔 ' + f + '，檢查有沒有拼錯。', 'include');
      incs.add(f);
    } else if ((m = /^#\s*define\s+([A-Za-z_]\w*)(\()?/.exec(s))) {
      if (m[2]) throw new CErr(L, 'function-like macro', '這個教學版還不支援「有參數的巨集」。', 'unsupported');
      const keep = [src, i, line];
      src = s.slice(m[0].length); i = 0; const body = [];
      bol = false;
      while (i < src.length) one(body);
      [src, i, line] = keep; body.forEach(t => t.line = L);
      macros[m[1]] = body;
    } else if (/^#\s*include/.test(s)) throw new CErr(L, '#include expects "FILENAME" or <FILENAME>', '#include 後面要用 < > 包住檔名，例如 <stdio.h>。', 'include');
    else throw new CErr(L, 'invalid preprocessing directive', '看不懂這個 # 指令，檢查拼字。', 'include');
  };
  while (i < src.length) one(toks);
  for (const [k, v] of [['NULL', 0], ['INT_MAX', 2147483647], ['INT_MIN', -2147483648], ['EOF', -1], ['SEEK_SET', 0], ['SEEK_CUR', 1], ['SEEK_END', 2], ['EXIT_SUCCESS', 0], ['EXIT_FAILURE', 1]]) if (!macros[k]) macros[k] = [{ k: 'num', v, t: T.int, line: 0, nul: k === 'NULL' }];
  const out = [], expand = (t, seen) => {
    if (t.k === 'id' && macros[t.v] && !seen.includes(t.v)) macros[t.v].forEach(b => expand({ ...b, line: t.line }, seen.concat(t.v)));
    else out.push(t);
  };
  toks.forEach(t => expand(t, []));
  out.push({ k: 'eof', v: 'end of input', line: out.length ? out[out.length - 1].line : 1 });
  return { toks: out, incs };
}

/* ---------- 語法 ---------- */
function parse(toks) {
  let p = 0;
  const cur = () => toks[p], is = v => cur().v === v && cur().k !== 'str' && cur().k !== 'chr';
  const show = t => t.k === 'str' ? 'string constant' : t.k === 'num' || t.k === 'chr' ? 'numeric constant' : t.k === 'eof' ? 'end of input' : "'" + t.v + "'";
  const zhName = t => t.k === 'eof' ? '程式結尾' : t.k === 'str' ? '字串' : t.k === 'chr' ? '字元' : '「' + t.v + '」';
  const eat = v => is(v) ? toks[p++] : null;
  const need = (v, zh) => {
    if (is(v)) return toks[p++];
    const t = cur(), prev = toks[p - 1] || t;
    let msg = zh;
    if (v === ';') msg = '在' + zhName(t) + '之前少了分號 ;' + (t.line > prev.line ? '。訊息指到第 ' + t.line + ' 行，但真正漏掉的是第 ' + prev.line + ' 行的結尾。' : '。');
    if (v === ')') msg = msg || '少了右小括號 )。';
    if (v === '}') msg = '大括號沒有成對，少了 }。';
    throw new CErr(t.line, "expected '" + v + "' before " + show(t), msg || '在' + zhName(t) + '之前少了 ' + v + '。', v === ';' ? 'semicolon' : 'bracket');
  };
  const typedefs = Object.create(null), tags = Object.create(null), consts = Object.create(null); let isStatic = false, isExt = false; typedefs.FILE = T.file;
  const isT = t => (t.k === 'kw' && TYPEKW.has(t.v)) || (t.k === 'id' && !!typedefs[t.v]);
  const isType = () => isT(cur());
  const constN = e => { if (e && e.t === 'num') return e.v; if (e && e.t === 'un' && e.op === '-') return -constN(e.a); if (e && e.t === 'bin') { const a = constN(e.a), b = constN(e.b); return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : e.op === '/' ? Math.trunc(a / b) : NaN; } return NaN; };
  const enumSpec = () => {     // 列舉：名稱就是整數常數，沒寫數字就接著上一個加 1
    if (cur().k === 'id') p++;
    if (!eat('{')) return T.int;
    let v = 0;
    while (!is('}')) {
      const n = ident();
      if (eat('=')) { v = constN(cond()); if (!Number.isInteger(v)) throw new CErr(n.line, "enumerator value for '" + n.v + "' is not an integer constant", '列舉的值必須是固定的整數。', 'type'); }
      if (n.v in consts) throw new CErr(n.line, "redeclaration of enumerator '" + n.v + "'", '列舉名稱 ' + n.v + ' 重複了。', 'redeclare');
      consts[n.v] = v++; if (!eat(',')) break;
    }
    need('}'); return T.int;
  };
  const structSpec = (L, kw) => {
    const tag = cur().k === 'id' ? toks[p++].v : '', nm = tag ? kw + ' ' + tag : kw;
    const t = tag && tags[tag] ? tags[tag] : { k: 'struct', name: nm, size: 0, align: 1, fields: null };
    if (tag) tags[tag] = t;
    if (!is('{')) return t;
    p++; if (t.fields) throw new CErr(L, "redefinition of '" + nm + "'", nm + ' 重複定義了。', 'redeclare');
    const fs = []; let off = 0, al = 1, big = 0; if (kw === 'union') t.un = true;
    while (!is('}')) {
      if (cur().k === 'eof') need('}');
      if (!isType()) throw new CErr(cur().line, "expected specifier-qualifier-list before " + show(cur()), '結構裡的每個成員都要寫型態。', 'type');
      const b = spec();
      do {
        let ft = stars(b); const n = ident(), d = dims(ft).d;
        for (let i = d.length - 1; i >= 0; i--) { const k = constN(d[i]); if (!(k > 0)) throw new CErr(n.line, "size of array '" + n.v + "' is not constant", '結構裡的陣列大小必須是固定的正整數。', 'array'); ft = arr(ft, k); }
        if (ft.k === 'struct' && !ft.fields) throw new CErr(n.line, "field '" + n.v + "' has incomplete type", '結構不能直接包含自己，要改用指標：' + ft.name + ' *' + n.v + ';', 'pointer');
        if (fs.some(f => f.n === n.v)) throw new CErr(n.line, "duplicate member '" + n.v + "'", '成員 ' + n.v + ' 重複了。', 'redeclare');
        const a = alignOf(ft); off = t.un ? 0 : Math.ceil(off / a) * a; fs.push({ n: n.v, t: ft, off }); off += ft.size; big = Math.max(big, off); al = Math.max(al, a);
      } while (eat(','));
      need(';');
    }
    p++; t.fields = fs; t.align = al; t.size = Math.max(1, Math.ceil(big / al) * al);
    return t;
  };
  const typedef = () => { p++; const b = spec(); do { let t = stars(b); const n = ident(), d = dims(t).d; for (let i = d.length - 1; i >= 0; i--) t = arr(t, constN(d[i])); if (t.k === 'struct' && (t.name === 'struct' || t.name === 'union')) t.name = n.v; typedefs[n.v] = t; } while (eat(',')); need(';'); return { t: 'empty', line: cur().line, td: 1 }; };
  const spec = () => {
    const L = cur().line, w = []; let ty = null, st = false, ex = false;
    while (isType()) {
      if (cur().k === 'id') { if (ty || w.length) break; ty = typedefs[toks[p++].v]; continue; }
      const tk = toks[p++], v = tk.v;
      if (ty && !['const', 'static', 'volatile'].includes(v)) throw new CErr(tk.line, "expected ';', identifier or '(' before '" + v + "'", '結構定義的右大括號 } 後面少了分號 ;。', 'semicolon');
      if (v === 'struct' || v === 'union') { ty = structSpec(L, v); continue; }
      if (v === 'enum') { ty = enumSpec(); continue; }
      if (v === 'extern') { ex = true; continue; }
      if (v === 'static') { st = true; continue; }
      if (!['const', 'volatile', 'auto', 'register'].includes(v)) w.push(v);
    }
    isStatic = st; isExt = ex; if (ty) return ty;
    const u = w.includes('unsigned'), h = x => w.includes(x);
    if (w.filter(x => ['int', 'char', 'float', 'double', 'void'].includes(x)).length > 1) throw new CErr(L, 'two or more data types in declaration specifiers', '這裡連寫了兩個型態。型態名稱是關鍵字，不能拿來當變數名稱。', 'name');
    if (h('void')) return T.void;
    if (h('double')) return T.double;
    if (h('float')) return T.float;
    if (h('char')) return u ? T.uchar : T.char;
    if (h('short')) return u ? T.ushort : T.short;
    if (w.filter(x => x === 'long').length > 1) throw new CErr(L, "'long long' not supported", '這個教學版還不支援 long long。', 'unsupported');
    if (h('long')) return u ? T.ulong : T.long;
    return u ? T.uint : T.int;
  };
  const stars = t => { while (eat('*')) { t = ptr(t); while (is('const')) p++; } return t; };
  const ident = () => {
    const t = cur();
    if (t.k === 'id') { p++; return t; }
    if (t.k === 'kw') throw new CErr(t.line, "expected identifier before '" + t.v + "'", '「' + t.v + '」是 C 的關鍵字，不能拿來當名稱。', 'name');
    if (t.k === 'num') throw new CErr(t.line, 'expected identifier before numeric constant', '名稱不能用數字開頭。', 'name');
    throw new CErr(t.line, 'expected identifier before ' + show(t), '這裡應該要有一個變數名稱。', 'name');
  };
  const dims = base => {
    const d = [];
    while (eat('[')) { d.push(is(']') ? null : assign()); need(']', '陣列少了右中括號 ]。'); }
    return { base, d };
  };
  const init = () => {
    if (eat('{')) { const a = []; while (!is('}')) { a.push(init()); if (!eat(',')) break; } need('}'); return { list: a }; }
    return assign();
  };
  const declTail = (base, L) => {
    const ds = [], sta = isStatic, ext = isExt;
    if (eat(';')) return { t: 'decl', ds, line: L };
    do {
      const t = stars(base), n = ident(), dm = dims(t);
      ds.push({ name: n.v, line: n.line, ty: t, d: dm.d, st: sta, ext, init: eat('=') ? init() : null });
    } while (eat(','));
    if (cur().k === 'op' && (is('-') || is('.')))
      throw new CErr(cur().line, "expected '=', ',', ';', 'asm' or '__attribute__' before '" + cur().v + "' token", '變數名稱只能用英文字母、數字和底線 _，不能有 ' + cur().v + '。', 'name');
    need(';');
    return { t: 'decl', ds, line: L };
  };
  /* 運算式 */
  const expr = () => { let a = assign(); while (is(',')) { const L = toks[p++].line; a = { t: 'comma', a, b: assign(), line: L }; } return a; };
  const assign = () => {
    const a = cond(), o = cur();
    if (o.k === 'op' && /^([+\-*/%&|^]|<<|>>)?=$/.test(o.v)) {
      p++;
      if (!['id', 'idx', 'deref', 'mem'].includes(a.t)) throw new CErr(o.line, 'lvalue required as left operand of assignment', '= 的左邊必須是變數。C 會把右邊的值放進左邊。', 'assign');
      return { t: 'asg', op: o.v.slice(0, -1), a, b: assign(), line: o.line };
    }
    return a;
  };
  const cond = () => {
    const c = bin(0);
    if (!is('?')) return c;
    const L = toks[p++].line, a = expr(); need(':', '條件運算子 ? 後面少了冒號 :。');
    return { t: 'cond', c, a, b: cond(), line: L };
  };
  const PREC = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
  const bin = l => {
    if (l === PREC.length) return unary();
    let a = bin(l + 1);
    while (cur().k === 'op' && PREC[l].includes(cur().v)) { const o = toks[p++]; a = { t: 'bin', op: o.v, a, b: bin(l + 1), line: o.line }; }
    return a;
  };
  const typeName = () => { let t = stars(spec()); return t; };
  const unary = () => {
    const t = cur();
    if (t.k === 'op') {
      if (t.v === '++' || t.v === '--') { p++; return { t: 'pre', op: t.v[0], a: unary(), line: t.line }; }
      if ('+-!~'.includes(t.v)) { p++; return { t: 'un', op: t.v, a: unary(), line: t.line }; }
      if (t.v === '*') { p++; return { t: 'deref', a: unary(), line: t.line }; }
      if (t.v === '&') { p++; return { t: 'addr', a: unary(), line: t.line }; }
      if (t.v === '(' && isT(toks[p + 1])) { p++; const ty = typeName(); need(')'); return { t: 'cast', ty, a: unary(), line: t.line }; }
    }
    if (t.v === 'sizeof' && t.k === 'kw') {
      p++;
      if (is('(') && isT(toks[p + 1])) { p++; const ty = typeName(); need(')'); return { t: 'sizeofT', ty, line: t.line }; }
      return { t: 'sizeof', a: unary(), line: t.line };
    }
    return postfix();
  };
  const postfix = () => {
    let a = primary();
    for (;;) {
      const t = cur();
      if (t.k !== 'op') return a;
      if (t.v === '(') {
        p++; const args = [];
        while (!is(')')) { args.push(assign()); if (!eat(',')) break; }
        need(')', '函式呼叫少了右小括號 )，或參數之間少了逗號。');
        if (a.t !== 'id') throw new CErr(t.line, 'called object is not a function', '這個東西不是函式，不能用 ( ) 呼叫。', 'call');
        a = { t: 'call', f: a.v, args, line: a.line };
      } else if (t.v === '[') { p++; const i = expr(); need(']', '少了右中括號 ]。'); a = { t: 'idx', a, i, line: t.line }; }
      else if (t.v === '++' || t.v === '--') { p++; a = { t: 'post', op: t.v[0], a, line: t.line }; }
      else if (t.v === '.' || t.v === '->') { p++; a = { t: 'mem', arrow: t.v === '->', a, f: ident().v, line: t.line }; }
      else return a;
    }
  };
  const primary = () => {
    const t = cur();
    if (t.k === 'num') { p++; return { t: 'num', v: t.v, ty: t.t, line: t.line }; }
    if (t.k === 'chr') { p++; return { t: 'num', v: t.v, ty: T.int, line: t.line, multi: t.multi }; }
    if (t.k === 'str') { p++; return { t: 'str', v: t.v, line: t.line }; }
    if (t.k === 'id') { p++; if (t.v in consts && !is('(')) return { t: 'num', v: consts[t.v], ty: T.int, line: t.line }; return { t: 'id', v: t.v, line: t.line }; }
    if (eat('(')) { const e = expr(); need(')'); return e; }
    if (t.v === 'else') throw new CErr(t.line, "'else' without a previous 'if'", 'else 前面找不到對應的 if，檢查大括號和分號。', 'bracket');
    throw new CErr(t.line, 'expected expression before ' + show(t), '在' + zhName(t) + '之前少了一個值或運算式。', 'expr');
  };
  /* 敘述 */
  const block = () => { const L = need('{').line, b = []; while (!is('}')) { if (cur().k === 'eof') need('}'); b.push(stmt()); } p++; return { t: 'block', b, line: L }; };
  const stmt = () => {
    const t = cur(), L = t.line;
    if (t.k === 'op' && t.v === '{') return block();
    if (eat(';')) return { t: 'empty', line: L };
    if (t.k === 'kw' && t.v === 'typedef') return typedef();
    if (isType() && toks[p + 1].v !== ':') return declTail(spec(), L);
    if (t.k === 'kw') switch (t.v) {
      case 'if': { p++; need('('); const c = expr(); need(')'); const a = stmt(); return { t: 'if', c, a, b: eat('else') ? stmt() : null, line: L }; }
      case 'while': { p++; need('('); const c = expr(); need(')'); return { t: 'while', c, s: stmt(), line: L }; }
      case 'do': { p++; const s = stmt(); need('while', 'do 後面少了 while。'); need('('); const c = expr(); need(')'); need(';'); return { t: 'do', c, s, line: L }; }
      case 'for': {
        p++; need('(');
        const a = is(';') ? (p++, null) : isType() ? declTail(spec(), L) : (() => { const e = { t: 'expr', e: expr(), line: L }; need(';'); return e; })();
        const c = is(';') ? null : expr(); need(';');
        const u = is(')') ? null : expr(); need(')');
        return { t: 'for', a, c, u, s: stmt(), line: L };
      }
      case 'switch': {
        p++; need('('); const c = expr(); need(')'); need('{'); const b = [];
        while (!is('}')) {
          if (cur().k === 'eof') need('}');
          if (eat('case')) { const v = cond(); need(':', 'case 後面少了冒號 :。'); b.push({ cs: v }); }
          else if (eat('default')) { need(':', 'default 後面少了冒號 :。'); b.push({ df: 1 }); }
          else b.push(stmt());
        }
        p++; return { t: 'switch', c, b, line: L };
      }
      case 'break': p++; need(';'); return { t: 'break', line: L };
      case 'continue': p++; need(';'); return { t: 'continue', line: L };
      case 'return': { p++; const e = is(';') ? null : expr(); need(';'); return { t: 'return', e, line: L }; }
      case 'goto': throw new CErr(L, "'" + t.v + "' not supported", '這個教學版還不支援 ' + t.v + '。', 'unsupported');
    }
    const e = expr(); need(';');
    return { t: 'expr', e, line: L };
  };
  const funcs = {}, globals = [];
  while (cur().k !== 'eof') {
    const L = cur().line;
    if (cur().v === 'typedef' && cur().k === 'kw') { typedef(); continue; }
    if (!isType()) {
      if (cur().k === 'id' && toks[p + 1].v === '(') throw new CErr(L, "expected '=', ',', ';', 'asm' or '__attribute__' before '{' token", '函式名稱前面少了回傳型態，例如 int main()。', 'main');
      throw new CErr(L, 'expected identifier or \'(\' before ' + show(cur()), '這一行跑到函式外面了，檢查大括號 { } 有沒有成對。', 'bracket');
    }
    const base = spec(); let nst = 0; while (toks[p + nst].v === '*' && toks[p + nst].k === 'op') nst++;
    if (toks[p + nst].k !== 'eof' && toks[p + nst + 1].v === '(' && toks[p + nst].k !== 'op') {
      const ty = stars(base), n = ident(); need('('); const ps = [];
      if (is('void') && toks[p + 1].v === ')') p++;
      while (!is(')')) {
        const b = stars(spec()), nm = cur().k === 'id' ? toks[p++].v : null, dm = dims(b);
        let pt = b; for (let i = dm.d.length - 1; i > 0; i--) { const k = constN(dm.d[i]); if (!(k > 0)) throw new CErr(cur().line, "array type has incomplete element type", '二維陣列當參數時，第二個 [ ] 一定要寫大小，例如 int a[][3]。', 'array'); pt = arr(pt, k); }
        ps.push({ name: nm, ty: dm.d.length ? ptr(pt) : b, d: dm.d });
        if (!eat(',')) break;
      }
      need(')');
      if (eat(';')) { funcs[n.v] = funcs[n.v] || { name: n.v, ty, ps, proto: 1 }; continue; }
      if (!is('{')) need('{', '函式後面少了左大括號 {。');
      funcs[n.v] = { name: n.v, ty, ps, body: block(), line: L };
    } else globals.push(declTail(base, L));
  }
  return { funcs, globals };
}

/* ---------- 語意檢查 ---------- */
function check(ast, incs, warn) {
  const scopes = [{ stdin: 1, stdout: 1, stderr: 1 }], exts = [];
  const find = n => { for (let i = scopes.length - 1; i >= 0; i--) if (Object.hasOwn(scopes[i], n)) return true; return false; };
  const near = n => {
    const all = Object.keys(LIB).concat(Object.keys(ast.funcs), ...scopes.map(Object.keys));
    const d = (a, b) => { const m = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); return m[a.length][b.length]; };
    const c = all.filter(x => x !== n && (x.toLowerCase() === n.toLowerCase() || (n.length > 2 && d(x, n) <= (n.length > 4 ? 2 : 1))));
    return c.length ? '是不是想寫 ' + c[0] + '？' : '';
  };
  const E = e => {
    if (!e) return;
    if (e.list) return e.list.forEach(E);
    switch (e.t) {
      case 'id': if (!find(e.v)) throw new CErr(e.line, "'" + e.v + "' undeclared (first use in this function)", '變數 ' + e.v + ' 還沒有宣告就使用。' + near(e.v), 'undeclared'); return;
      case 'call':
        if (ast.funcs[e.f]) {
          const n = ast.funcs[e.f].ps.length;
          if (e.args.length !== n) throw new CErr(e.line, 'too ' + (e.args.length < n ? 'few' : 'many') + " arguments to function '" + e.f + "'", '函式 ' + e.f + ' 需要 ' + n + ' 個參數，這裡給了 ' + e.args.length + ' 個。', 'call');
        } else if (['getch', 'getche', 'realloc', 'qsort'].includes(e.f)) throw new CErr(e.line, "'" + e.f + "' not supported", '這個教學版還不支援 ' + e.f + '。', 'unsupported');
        else if (!LIB[e.f]) throw new CErr(e.line, "undefined reference to '" + e.f + "'", '找不到叫做 ' + e.f + ' 的函式。' + (near(e.f) || '檢查拼字和大小寫。'), 'spelling');
        else if (!incs.has(LIB[e.f])) warn(e.line, "implicit declaration of function '" + e.f + "'", '使用 ' + e.f + ' 前要先 #include <' + LIB[e.f] + '>。', 'include');
        return e.args.forEach(E);
    }
    if (e.t === 'pre' || e.t === 'post') { if (!['id', 'idx', 'deref', 'mem'].includes(e.a.t)) throw new CErr(e.line, 'lvalue required as ' + (e.op === '+' ? 'increment' : 'decrement') + ' operand', e.op + e.op + ' 只能用在變數上。', 'assign'); }
    ['a', 'b', 'c', 'i'].forEach(k => e[k] && typeof e[k] === 'object' && E(e[k]));
  };
  const D = s => s.ds.forEach(d => {
    const sc = scopes[scopes.length - 1];
    d.d.forEach(E);
    if (d.ext && !d.init) { exts.push(d); sc[d.name] = sc[d.name] || 2; return; }
    if (Object.hasOwn(sc, d.name) && sc[d.name] !== 2) throw new CErr(d.line, "redeclaration of '" + d.name + "' with no linkage", '變數 ' + d.name + ' 重複宣告了。型態只要在第一次宣告時寫。', 'redeclare');
    if (d.ty.k === 'void') throw new CErr(d.line, "variable or field '" + d.name + "' declared void", 'void 不能拿來宣告變數。', 'type');
    sc[d.name] = 1; E(d.init);
  });
  const S = s => {
    if (!s) return;
    switch (s.t) {
      case 'decl': return D(s);
      case 'block': scopes.push({}); s.b.forEach(S); scopes.pop(); return;
      case 'expr': return E(s.e);
      case 'if': E(s.c); S(s.a); return S(s.b);
      case 'while': case 'do': E(s.c); return S(s.s);
      case 'for': scopes.push({}); S(s.a); E(s.c); E(s.u); S(s.s); scopes.pop(); return;
      case 'switch': E(s.c); scopes.push({}); s.b.forEach(x => x.cs ? E(x.cs) : x.df ? 0 : S(x)); scopes.pop(); return;
      case 'return': return E(s.e);
    }
  };
  ast.globals.forEach(D);
  for (const f of Object.values(ast.funcs)) if (f.body) {
    scopes.push({}); f.ps.forEach(q => q.name && (scopes[scopes.length - 1][q.name] = 1));
    f.body.b.forEach(S); scopes.pop();
  }
  exts.forEach(d => { if (!ast.globals.some(g => g.ds.some(q => q.name === d.name && (!q.ext || q.init)))) throw new CErr(d.line, "undefined reference to '" + d.name + "'", 'extern 只是說「' + d.name + ' 在別的地方」，但整個程式都找不到它的定義。', 'undeclared'); });
  if (!ast.funcs.main || !ast.funcs.main.body) throw new CErr(1, "undefined reference to 'main'", '找不到 main 函式，程式不知道從哪裡開始。檢查 main 的拼字。', 'main');
}

/* ---------- 執行 ---------- */
function exec(ast, opt, warn) {
  const MEM = 1 << 20, HEAP = 1 << 18, LIT = MEM - 65536, buf = new ArrayBuffer(MEM), dv = new DataView(buf), u8 = new Uint8Array(buf), ok = new Uint8Array(MEM);
  for (let i = 0, s = 12345; i < MEM; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; u8[i] = s >> 16; }
  let sp = 4096, lit = LIT, hp = HEAP, stepsN = 0, line = 0, seed = 1;
  const out = [], steps = [], frames = [], lits = new Map(), blocks = [null], own = new Int32Array((LIT - HEAP) >> 4), statics = new Map();
  const MAX = opt.maxSteps || 300000, SNAP = 800;
  const crash = (en, zh, tag) => { throw new CErr(line, en, zh, tag); };
  const alloc = n => { const a = sp = (sp + 7) & ~7; sp += n; if (sp > HEAP - 4096) crash('stack overflow', '記憶體用完了。是不是遞迴沒有停止條件？', 'recursion'); return a; };
  const chk = (a, n) => { if (a < 4096 || a + n > MEM) crash('Segmentation fault', a === 0 ? '程式當掉了：存取了 NULL 指標。' : '程式當掉了：存取了不屬於你的記憶體位址。', 'segv');
    if (a >= HEAP && a < LIT) { const b = blocks[own[(a - HEAP) >> 4]]; if (!b || a + n > b.a + b.size) crash('heap-buffer-overflow', '讀寫超出了 malloc 配置的範圍。', 'bounds'); if (b.freed) crash('heap-use-after-free', '這塊記憶體已經 free 了，不能再使用（懸空指標）。', 'dangling'); } };
  const hAlloc = n => { n = Math.max(1, n); const a = hp; if (hp + n + 32 > LIT) crash('out of memory', 'malloc 配置了太多記憶體。', 'memory'); hp = (hp + n + 31) & ~15; const id = blocks.push({ a, size: n, ty: null, freed: false }) - 1; for (let i = (a - HEAP) >> 4; i <= (a + n - 1 - HEAP) >> 4; i++) own[i] = id; return a; };
  const blockAt = a => a >= HEAP && a < LIT ? blocks[own[(a - HEAP) >> 4]] : null;
  const load = (t, a) => {
    chk(a, t.size);
    if (t.k === 'flt') return t.size === 4 ? dv.getFloat32(a, true) : dv.getFloat64(a, true);
    if (t.k === 'ptr') return dv.getUint32(a, true);
    return t.size === 1 ? (t.uns ? dv.getUint8(a) : dv.getInt8(a)) : t.size === 2 ? (t.uns ? dv.getUint16(a, true) : dv.getInt16(a, true)) : (t.uns ? dv.getUint32(a, true) : dv.getInt32(a, true));
  };
  const store = (t, a, v, x) => {
    chk(a, t.size);
    if (t.k === 'struct') { if (x && x.bytes) { u8.set(x.bytes, a); ok.set(x.okb, a); } return; }
    if (t.k === 'flt') t.size === 4 ? dv.setFloat32(a, v, true) : dv.setFloat64(a, v, true);
    else if (t.k === 'ptr') { dv.setUint32(a, v, true); dv.setUint32(a + 4, 0, true); }
    else t.size === 1 ? dv.setInt8(a, v) : t.size === 2 ? dv.setInt16(a, v, true) : dv.setInt32(a, v, true);
    ok.fill(1, a, a + t.size);
  };
  /* 檔案：FS 是這次執行用的虛擬檔案，不會碰到真正的硬碟 */
  const FS = new Map(Object.entries(opt.files || {}).map(([k, v]) => [k, { b: utf8(v) }])), streams = new Map(), STD = Object.create(null);
  const cell = n => { lit = (lit + 7) & ~7; const a = lit; lit += n; ok.fill(1, a, a + n); return a; };
  const stream = o => { const a = cell(8); streams.set(a, Object.assign({ p: 0, open: 1, eof: 0 }, o)); return a; };
  const IN = streams.get((STD.stdin = { a0: stream({ f: { b: utf8(opt.stdin || '') }, r: 1, name: 'stdin' }) }).a0);
  STD.stdout = { a0: stream({ f: { b: [] }, w: 1, con: 1, name: 'stdout' }) }; STD.stderr = { a0: stream({ f: { b: [] }, w: 1, con: 1, name: 'stderr' }) };
  for (const k in STD) { const q = cell(8); dv.setUint32(q, STD[k].a0, true); STD[k] = { ty: ptr(T.file), a: q }; }
  const conv = (x, t) => {
    if (t.k === 'void') return { t, v: 0 };
    if (t.k === 'struct' || x.t.k === 'struct') { if (t !== x.t) crash('incompatible types when assigning', '兩邊的結構型態不一樣，不能指定。', 'type'); return x; }
    if (t.k === 'flt') { if (x.t.k === 'ptr') crash('incompatible types', '不能把位址放進浮點數。', 'type'); return { t, v: t.size === 4 ? Math.fround(x.v) : x.v }; }
    if (t.k === 'ptr') { if (x.t.k !== 'ptr' && !(x.v === 0)) warn(line, 'assignment makes pointer from integer without a cast', '把整數當成位址使用了。', 'pointer'); const hb = t.to.k !== 'void' && blockAt(x.v); if (hb && !hb.ty && hb.a === x.v) hb.ty = t.to; return { t, v: x.v >>> 0 }; }
    if (x.t.k === 'ptr') warn(line, 'assignment makes integer from pointer without a cast', '把位址（或字串）放進整數或字元變數了。單一字元要用單引號，例如 \'A\'。', 'quoteType');
    let v = x.t.k === 'flt' ? Math.trunc(x.v) : x.v;
    if (!isFinite(v) || (x.t.k === 'flt' && Math.abs(v) > 4294967295)) v = -2147483648;
    v = t.size === 1 ? (t.uns ? v & 255 : v << 24 >> 24) : t.size === 2 ? (t.uns ? v & 65535 : v << 16 >> 16) : t.uns ? v >>> 0 : v | 0;
    return { t, v };
  };
  const scope = () => frames[frames.length - 1].sc;
  const look = n => { const s = scope(); for (let i = s.length - 1; i >= 0; i--) if (Object.hasOwn(s[i], n)) return s[i][n]; return G[n] || STD[n]; };
  const G = Object.create(null);
  const strAt = n => { if (!lits.has(n)) { lits.set(n, lit); n.v.concat(0).forEach((b, i) => { u8[lit + i] = b; ok[lit + i] = 1; }); lit += n.v.length + 1; } return lits.get(n); };
  const cstr = a => { const b = []; chk(a, 1); while (u8[a]) { b.push(u8[a++]); chk(a, 1); } return b; };

  const read = (t, a, name) => {
    if (t.k === 'arr') return { t: ptr(t.of), v: a };
    chk(a, t.size);
    if (t.k === 'struct') return { t, v: a, bytes: u8.slice(a, a + t.size), okb: ok.slice(a, a + t.size) };
    if (!ok[a]) warn(line, (name ? "'" + name + "'" : 'value') + ' is used uninitialized', '變數 ' + (name || '') + ' 還沒有給值就拿來用，讀到的是記憶體裡的垃圾值。', 'uninit');
    return { t, v: load(t, a) };
  };
  const lval = e => {
    switch (e.t) {
      case 'id': { const v = look(e.v); return { t: v.ty, a: v.a, name: e.v }; }
      case 'deref': { const x = ev(e.a); if (x.t.k !== 'ptr') crash("invalid type argument of unary '*'", '* 後面必須是指標。', 'pointer'); return { t: x.t.to, a: x.v }; }
      case 'idx': {
        const b = ev(e.a), i = ev(e.i);
        if (b.t.k !== 'ptr') crash('subscripted value is neither array nor pointer', '這個變數不是陣列，不能用 [ ]。', 'array');
        if (e.a.t === 'id') { const v = look(e.a.v); if (v.ty.k === 'arr' && (i.v < 0 || i.v >= v.ty.n)) warn(line, 'array subscript ' + i.v + ' is out of bounds', '陣列 ' + e.a.v + ' 只有 ' + v.ty.n + ' 格（0～' + (v.ty.n - 1) + '），讀寫到了第 ' + i.v + ' 格。', 'bounds'); }
        return { t: b.t.to, a: b.v + i.v * b.t.to.size };
      }
    }
    if (e.t === 'mem') {
      let st, base;
      if (e.arrow) { const x = ev(e.a); if (x.t.k !== 'ptr') crash("invalid type argument of '->'", '-> 的左邊必須是指標。一般的結構變數要用點 .', 'pointer'); st = x.t.to; base = x.v; if (!base) crash('Segmentation fault', '程式當掉了：指標是 NULL，不能用 -> 取成員。先檢查它是不是 NULL。', 'nullptr'); }
      else { const l = lval(e.a); st = l.t; base = l.a; if (st.k === 'ptr') crash("request for member '" + e.f + "' in something not a structure", '這是指標，取成員要用 -> 而不是點 .', 'pointer'); }
      const f = st.k === 'struct' && st.fields && st.fields.find(q => q.n === e.f);
      if (!f) crash("'" + st.name + "' has no member named '" + e.f + "'", st.name + ' 裡沒有叫做 ' + e.f + ' 的成員。', 'member');
      return { t: f.t, a: base + f.off, name: e.f };
    }
    crash('lvalue required', '這裡需要一個變數。', 'assign');
  };
  const arith = (op, a, b) => {
    if (a.t.k === 'ptr' || b.t.k === 'ptr') {
      if (op === '+' && a.t.k === 'ptr' && b.t.k === 'int') return { t: a.t, v: a.v + b.v * a.t.to.size };
      if (op === '+' && b.t.k === 'ptr' && a.t.k === 'int') return { t: b.t, v: b.v + a.v * b.t.to.size };
      if (op === '-' && a.t.k === 'ptr' && b.t.k === 'int') return { t: a.t, v: a.v - b.v * a.t.to.size };
      if (op === '-' && a.t.k === 'ptr' && b.t.k === 'ptr') return { t: T.int, v: (a.v - b.v) / a.t.to.size };
      const c = { '==': a.v === b.v, '!=': a.v !== b.v, '<': a.v < b.v, '>': a.v > b.v, '<=': a.v <= b.v, '>=': a.v >= b.v }[op];
      if (c === undefined) crash('invalid operands to binary ' + op, '位址（或字串）不能這樣運算。', 'pointer');
      return { t: T.int, v: +c };
    }
    const fl = a.t.k === 'flt' || b.t.k === 'flt';
    if (fl && ['%', '<<', '>>', '&', '|', '^'].includes(op)) crash('invalid operands to binary ' + op + " (have 'double')", op + ' 只能用在整數。', 'type');
    const dbl = a.t === T.double || b.t === T.double;
    const uns = !fl && ((a.t.uns && a.t.size === 4) || (b.t.uns && b.t.size === 4));
    let x = a.v, y = b.v;
    if (uns) { x = x >>> 0; y = y >>> 0; }
    switch (op) { case '==': return { t: T.int, v: +(x === y) }; case '!=': return { t: T.int, v: +(x !== y) }; case '<': return { t: T.int, v: +(x < y) }; case '>': return { t: T.int, v: +(x > y) }; case '<=': return { t: T.int, v: +(x <= y) }; case '>=': return { t: T.int, v: +(x >= y) }; }
    if (fl) { const v = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : x / y; return { t: dbl ? T.double : T.float, v: dbl ? v : Math.fround(v) }; }
    if ((op === '/' || op === '%') && y === 0) crash('Floating point exception (division by zero)', '程式當掉了：整數除以 0。', 'divzero');
    let v;
    switch (op) {
      case '+': v = x + y; break; case '-': v = x - y; break; case '*': v = Math.imul(x, y); break;
      case '/': v = Math.trunc(x / y); break; case '%': v = x % y; break;
      case '<<': v = x << y; break; case '>>': v = a.t.uns && a.t.size === 4 ? x >>> y : x >> y; break;
      case '&': v = x & y; break; case '|': v = x | y; break; case '^': v = x ^ y; break;
    }
    return uns ? { t: T.uint, v: v >>> 0 } : { t: T.int, v: v | 0 };
  };
  const typeOf = e => {      // sizeof 用
    switch (e.t) {
      case 'id': return look(e.v).ty; case 'str': return arr(T.char, e.v.length + 1); case 'num': return e.ty;
      case 'idx': { const b = typeOf(e.a); return b.of || b.to; } case 'deref': { const b = typeOf(e.a); return b.of || b.to; }
      case 'mem': { const b = typeOf(e.a), st = b.k === 'ptr' ? b.to : b, f = st.fields && st.fields.find(q => q.n === e.f); return f ? f.t : T.int; }
      case 'addr': return ptr(typeOf(e.a)); case 'cast': return e.ty; case 'sizeof': case 'sizeofT': return T.uint;
      case 'bin': { const a = typeOf(e.a), b = typeOf(e.b); return a.k === 'ptr' ? a : b.k === 'ptr' ? b : ['&&', '||', '==', '!=', '<', '>', '<=', '>='].includes(e.op) ? T.int : a === T.double || b === T.double ? T.double : a.k === 'flt' || b.k === 'flt' ? T.float : a === T.uint || b === T.uint ? T.uint : T.int; }
      case 'asg': case 'pre': case 'post': return typeOf(e.a);
      case 'un': { const a = typeOf(e.a); return a.k === 'int' && a.size < 4 ? T.int : a; }
      case 'call': return ast.funcs[e.f] ? ast.funcs[e.f].ty : ['sqrt', 'pow', 'fabs'].includes(e.f) ? T.double : T.int;
    }
    return T.int;
  };
  const ev = e => {
    if (++stepsN > MAX) crash('time limit', '程式跑太久了，可能是無窮迴圈。檢查迴圈的條件會不會變成假。', 'infinite');
    switch (e.t) {
      case 'num': return { t: e.ty, v: e.v };
      case 'str': return { t: ptr(T.char), v: strAt(e) };
      case 'id': { const v = look(e.v); return read(v.ty, v.a, e.v); }
      case 'idx': case 'deref': case 'mem': { const l = lval(e); return read(l.t, l.a, e.t === 'mem' ? e.f : e.t === 'idx' && e.a.t === 'id' ? e.a.v + '[]' : ''); }
      case 'addr': { const l = lval(e.a); return { t: ptr(l.t), v: l.a, addr: 1 }; }
      case 'cast': return conv(ev(e.a), e.ty);
      case 'sizeofT': return { t: T.uint, v: e.ty.size };
      case 'sizeof': return { t: T.uint, v: typeOf(e.a).size };
      case 'comma': ev(e.a); return ev(e.b);
      case 'cond': return ev(e.c).v ? ev(e.a) : ev(e.b);
      case 'un': {
        const x = ev(e.a);
        if (e.op === '!') return { t: T.int, v: +!x.v };
        if (x.t.k === 'ptr') crash('wrong type argument to unary operator', '位址不能這樣運算。', 'pointer');
        if (e.op === '~') { if (x.t.k === 'flt') crash("wrong type argument to bit-complement", '~ 只能用在整數。', 'type'); return arith('^', x, { t: T.int, v: -1 }); }
        return e.op === '-' ? (x.t.k === 'flt' ? { t: x.t, v: -x.v } : arith('-', { t: T.int, v: 0 }, x)) : x.t.k === 'flt' ? x : arith('+', x, { t: T.int, v: 0 });
      }
      case 'bin': {
        if (e.op === '&&') return { t: T.int, v: +!!(ev(e.a).v && ev(e.b).v) };
        if (e.op === '||') return { t: T.int, v: +!!(ev(e.a).v || ev(e.b).v) };
        const a = ev(e.a); return arith(e.op, a, ev(e.b));
      }
      case 'asg': {
        const l = lval(e.a); let r = ev(e.b);
        if (l.t.k === 'arr') crash('assignment to expression with array type', '陣列不能直接用 = 指定。字串要用 strcpy。', 'array');
        if (e.op) r = arith(e.op, read(l.t, l.a, l.name), r);
        const x = conv(r, l.t); store(l.t, l.a, x.v, x); return x;
      }
      case 'pre': case 'post': {
        const l = lval(e.a), o = read(l.t, l.a, l.name), n = conv(arith(e.op, o, { t: T.int, v: 1 }), l.t);
        store(l.t, l.a, n.v); return e.t === 'pre' ? n : o;
      }
      case 'call': return call(e);
    }
    throw new Error('eval ' + e.t);
  };
  const call = e => {
    const keep = line, args = e.args.map(ev); line = e.line;
    const f = ast.funcs[e.f];
    if (f) {
      if (!f.body) crash("undefined reference to '" + e.f + "'", '函式 ' + e.f + ' 只有宣告，沒有內容。', 'call');
      const base = sp, fr = { name: f.name, sc: [Object.create(null)] };
      const vals = args.map((a, i) => conv(a, f.ps[i].ty));
      frames.push(fr);
      if (frames.length > 400) crash('stack overflow', '函式呼叫太多層。是不是遞迴沒有停止條件？', 'recursion');
      f.ps.forEach((q, i) => { const a = alloc(q.ty.size); fr.sc[0][q.name] = { ty: q.ty, a }; store(q.ty, a, vals[i].v, vals[i]); });
      let r = { t: T.int, v: 0 };
      try { f.body.b.forEach(st); } catch (x) { if (x instanceof Ret) r = x.v ? conv(x.v, f.ty) : { t: T.void, v: 0 }; else throw x; }
      frames.pop(); ok.fill(0, base, sp); sp = base; line = keep;
      return r;
    }
    const r = LIBF[e.f](args, e); return r === undefined ? { t: T.int, v: 0 } : r;
  };
  const put = b => { if (out.length + b.length > 60000) crash('output limit', '輸出太多了，可能是無窮迴圈。', 'infinite'); for (const x of b) out.push(x); };
  const int = v => ({ t: T.int, v }), dbl = v => ({ t: T.double, v });
  const rd = (F = IN) => F.p < F.f.b.length ? F.f.b[F.p++] : (F.eof = 1, -1);
  const strOf = a => new TextDecoder().decode(new Uint8Array(cstr(a))), cptr = v => ({ t: ptr(T.char), v }), chr = f => a => int(f(String.fromCharCode(a[0].v & 255)) ? 1 : 0);
  const file = (x, fn, need) => {
    if (!x || x.t.k !== 'ptr' || (x.t.to !== T.file && x.v)) crash("incompatible type for argument of '" + fn + "'", fn + ' 需要一個 FILE 指標（例如 fp），才知道是哪個檔案。', 'file');
    if (!x.v) crash('Segmentation fault', '程式當掉了：檔案指標是 NULL，代表 fopen 沒有成功。先檢查它是不是 NULL。', 'file');
    const F = streams.get(x.v); if (!F || !F.open) crash('use of closed file', '這個檔案已經用 fclose 關掉了，不能再使用。', 'file');
    if (need === 'r' && !F.r) { warn(line, 'read from a file opened for writing', '這個檔案是用只能寫的模式打開的，讀不到東西。要讀請用 "r"。', 'file'); return null; }
    if (need === 'w' && !F.w) { warn(line, 'write to a file opened for reading', '這個檔案是用 "r" 打開的，只能讀，寫不進去。', 'file'); return null; }
    return F;
  };
  const wr = (F, b) => { if (!F) return -1; if (F.con) { put(b); return b.length; } if (F.app) F.p = F.f.b.length; if (F.p + b.length > 60000) crash('output limit', '寫進檔案的東西太多了，可能是無窮迴圈。', 'infinite'); while (F.f.b.length < F.p) F.f.b.push(0); for (const x of b) F.f.b[F.p++] = x & 255; return b.length; };
  const line1 = (F, p, max) => { const a0 = p; let c, n = 0; while (n < max - 1 && (c = rd(F)) !== -1) { store(T.char, p++, c); n++; if (c === 10) break; } if (!n) return cptr(0); store(T.char, p, 0); return cptr(a0); };
  /* 目的地是陣列時，檢查放不放得下（多放會蓋到別的變數） */
  const room = (a, n, fn) => { for (const f of frames.concat({ sc: [G] })) for (const s of f.sc) for (const k in s) { const o = s[k]; if (o.ty.k === 'arr' && a >= o.a && a < o.a + o.ty.size) { if (a + n > o.a + o.ty.size) warn(line, "'" + fn + "' writing " + n + ' bytes into a region of size ' + (o.a + o.ty.size - a), '陣列 ' + k + ' 放不下。連同結尾的 \\0 需要 ' + n + ' 格，這裡只剩 ' + (o.a + o.ty.size - a) + ' 格，多出來的會蓋到別的變數。', 'bounds'); return; } } };
  const LIBF = {
    printf: a => { const b = format(a); put(b); return int(b.length); },
    scanf: a => int(scan(a)),
    puts: a => { if (a[0].t.k !== 'ptr') crash('Segmentation fault', '程式當掉了：puts 要給字串，這裡給的不是字串。', 'format'); put(cstr(a[0].v).concat(10)); }, putchar: a => { put([a[0].v & 255]); return a[0]; }, getchar: () => int(rd()),
    gets: a => { warn(line, "the 'gets' function is dangerous and should not be used", 'gets 不會檢查長度，C11 已經移除它。改用 fgets。', 'gets'); let p = a[0].v, c, n = 0; while ((c = rd()) !== -1 && c !== 10) { store(T.char, p++, c); n++; } if (c === -1 && !n) return { t: ptr(T.char), v: 0 }; store(T.char, p, 0); return a[0]; },
    fgets: a => { if (a.length < 3) crash("too few arguments to function 'fgets'", 'fgets 要給三樣東西：放哪裡、最多幾格、從哪裡讀。例如 fgets(s, 80, stdin);', 'call'); const F = file(a[2], 'fgets', 'r'); return F ? line1(F, a[0].v, a[1].v) : cptr(0); },
    fopen: a => { if (a.length < 2) crash("too few arguments to function 'fopen'", 'fopen 要給兩樣東西：檔名和模式。例如 fopen("a.txt", "r");', 'call'); if (a[1].t.k !== 'ptr') crash("passing argument 2 of 'fopen' makes pointer from integer", '模式要用雙引號，例如 "r"。', 'quoteType'); const n = strOf(a[0].v), m = strOf(a[1].v), k = m[0], plus = m.includes('+'); if (!/^[rwa](b\+?|\+b?)?$/.test(m)) { warn(line, 'invalid fopen mode "' + m + '"', '沒有 "' + m + '" 這種模式。常用的是 "r" 讀、"w" 重寫、"a" 接在後面。', 'file'); return { t: ptr(T.file), v: 0 }; }
      if (k === 'r' && !FS.has(n)) return { t: ptr(T.file), v: 0 }; if (!FS.has(n)) FS.set(n, { b: [] }); const f = FS.get(n); if (k === 'w') f.b = []; return { t: ptr(T.file), v: stream({ f, name: n, r: k === 'r' || plus, w: k !== 'r' || plus, app: k === 'a' }) }; },
    fclose: a => { file(a[0], 'fclose').open = 0; return int(0); }, fflush: () => int(0),
    fprintf: a => { const F = file(a[0], 'fprintf', 'w'), b = format(a.slice(1)); return int(wr(F, b)); }, fscanf: a => { const F = file(a[0], 'fscanf', 'r'); return int(F ? scan(a.slice(1), F) : -1); },
    fgetc: a => { const F = file(a[0], 'fgetc', 'r'); return int(F ? rd(F) : -1); }, getc: a => LIBF.fgetc(a),
    fputc: a => { if (a.length < 2) file(null, 'fputc'); const F = file(a[1], 'fputc', 'w'); wr(F, [a[0].v & 255]); return a[0]; }, putc: a => LIBF.fputc(a),
    fputs: a => { if (a.length < 2) file(null, 'fputs'); return int(wr(file(a[1], 'fputs', 'w'), cstr(a[0].v))); },
    feof: a => int(file(a[0], 'feof').eof), rewind: a => { const F = file(a[0], 'rewind'); F.p = 0; F.eof = 0; }, ftell: a => int(file(a[0], 'ftell').p),
    fseek: a => { const F = file(a[0], 'fseek'), q = (a[2].v === 1 ? F.p : a[2].v === 2 ? F.f.b.length : 0) + a[1].v; if (q < 0) return int(-1); F.p = q; F.eof = 0; return int(0); },
    fread: a => { const F = file(a[3], 'fread', 'r'), z = a[1].v; let n = 0; while (F && n < a[2].v && F.p + z <= F.f.b.length) { for (let i = 0; i < z; i++) store(T.char, a[0].v + n * z + i, F.f.b[F.p++]); n++; } if (F && n < a[2].v) F.eof = 1; return int(n); },
    fwrite: a => { const F = file(a[3], 'fwrite', 'w'), z = a[1].v * a[2].v; chk(a[0].v, z); return F ? (wr(F, Array.from(u8.slice(a[0].v, a[0].v + z))), int(a[2].v)) : int(0); },
    remove: a => int(FS.delete(strOf(a[0].v)) ? 0 : -1),
    malloc: a => ({ t: ptr(T.void), v: hAlloc(a[0].v) }),
    calloc: a => { const n = a[0].v * a[1].v, q = hAlloc(n); u8.fill(0, q, q + n); ok.fill(1, q, q + n); return { t: ptr(T.void), v: q }; },
    free: a => { if (!a[0].v) return; const b = blockAt(a[0].v); if (!b || b.a !== a[0].v) crash('free(): invalid pointer', '只能 free 由 malloc 拿到的位址。', 'free'); if (b.freed) crash('free(): double free detected', '同一塊記憶體 free 了兩次。', 'free'); b.freed = true; },
    system: () => int(0), exit: a => { throw new Exit(a[0].v); }, abs: a => int(Math.abs(a[0].v)), time: () => int(Math.floor(Date.now() / 1000)),
    srand: a => { seed = a[0].v; }, rand: () => { seed = (Math.imul(seed, 214013) + 2531011) | 0; return int((seed >> 16) & 32767); },
    atoi: a => int(parseInt(String.fromCharCode(...cstr(a[0].v)), 10) | 0),
    strlen: a => ({ t: T.uint, v: cstr(a[0].v).length }),
    strcpy: a => { const s = cstr(a[1].v).concat(0); room(a[0].v, s.length, 'strcpy'); s.forEach((b, i) => store(T.char, a[0].v + i, b)); return a[0]; },
    strcat: a => { const n = cstr(a[0].v).length, s = cstr(a[1].v).concat(0); room(a[0].v, n + s.length, 'strcat'); s.forEach((b, i) => store(T.char, a[0].v + n + i, b)); return a[0]; },
    strncpy: a => { const s = cstr(a[1].v), n = a[2].v; room(a[0].v, n, 'strncpy'); for (let i = 0; i < n; i++) store(T.char, a[0].v + i, s[i] || 0); return a[0]; },
    strncat: a => { const n = cstr(a[0].v).length, s = cstr(a[1].v).slice(0, a[2].v).concat(0); room(a[0].v, n + s.length, 'strncat'); s.forEach((b, i) => store(T.char, a[0].v + n + i, b)); return a[0]; },
    strncmp: a => { const x = cstr(a[0].v), y = cstr(a[1].v); for (let i = 0; i < a[2].v; i++) { const p = x[i] || 0, q = y[i] || 0; if (p !== q) return int(p < q ? -1 : 1); if (!p) break; } return int(0); },
    stricmp: a => { const L = v => cstr(v).map(c => c > 64 && c < 91 ? c + 32 : c), x = L(a[0].v), y = L(a[1].v); for (let i = 0; ; i++) { const p = x[i] || 0, q = y[i] || 0; if (p !== q) return int(p < q ? -1 : 1); if (!p) return int(0); } },
    strchr: a => { const i = cstr(a[0].v).concat(0).indexOf(a[1].v & 255); return cptr(i < 0 ? 0 : a[0].v + i); },
    strstr: a => { const x = cstr(a[0].v), y = cstr(a[1].v); for (let i = 0; i + y.length <= x.length; i++) if (y.every((c, k) => x[i + k] === c)) return cptr(a[0].v + i); return cptr(0); },
    toupper: a => int(a[0].v > 96 && a[0].v < 123 ? a[0].v - 32 : a[0].v), tolower: a => int(a[0].v > 64 && a[0].v < 91 ? a[0].v + 32 : a[0].v),
    isdigit: chr(c => /[0-9]/.test(c)), isalpha: chr(c => /[A-Za-z]/.test(c)), isalnum: chr(c => /[A-Za-z0-9]/.test(c)), isupper: chr(c => /[A-Z]/.test(c)), islower: chr(c => /[a-z]/.test(c)), isspace: chr(c => /[ \t\n\v\f\r]/.test(c)), ispunct: chr(c => /[!-\/:-@[-`{-~]/.test(c)),
    atof: a => dbl(parseFloat(String.fromCharCode(...cstr(a[0].v))) || 0), floor: a => dbl(Math.floor(a[0].v)), ceil: a => dbl(Math.ceil(a[0].v)),
    strcmp: a => { const x = cstr(a[0].v), y = cstr(a[1].v); for (let i = 0; ; i++) { const p = x[i] || 0, q = y[i] || 0; if (p !== q) return int(p < q ? -1 : 1); if (!p) return int(0); } },
    sqrt: a => dbl(Math.sqrt(a[0].v)), pow: a => dbl(Math.pow(a[0].v, a[1].v)), fabs: a => dbl(Math.abs(a[0].v))
  };
  /* printf */
  const bits = v => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, v, true); return d; };
  const expo = (v, p) => v.toExponential(p).replace(/e([+-])(\d)$/, 'e$10$2');
  const fixed = (v, p) => Math.abs(v) < 1e21 ? v.toFixed(p) : BigInt(v).toString() + (p ? '.' + '0'.repeat(p) : '');
  const format = a => {
    if (a[0].t.k !== 'ptr') crash('passing argument 1 of printf makes pointer from integer', 'printf 的第一個參數必須是雙引號包住的字串。', 'format');
    const f = cstr(a[0].v), o = []; let n = 1;
    const next = (c, want) => {
      if (n >= a.length) { warn(line, "format '%" + c + "' expects a matching argument", 'printf 裡的 %' + c + ' 沒有對應的資料，會印出垃圾值。', 'format'); return { t: T.int, v: -858993460, missing: 1 }; }
      const x = a[n++], got = x.t.k === 'flt' ? 'flt' : x.t.k;
      if (want && got !== want) warn(line, "format '%" + c + "' expects argument of type '" + ({ int: 'int', flt: 'double', ptr: 'char *' })[want] + "', but argument " + n + " has type '" + (got === 'flt' ? 'double' : x.t.name) + "'", '%' + c + ' 要配' + ({ int: '整數', flt: '浮點數', ptr: '字串' })[want] + '，這裡給的是' + (got === 'flt' ? '浮點數' : got === 'int' ? '整數' : '位址') + '，印出來會是錯的。', 'format');
      return x;
    };
    for (let i = 0; i < f.length; i++) {
      if (f[i] !== 37) { o.push(f[i]); continue; }
      const m = /^%([-+ #0]*)(\*|\d+)?(?:\.(\*|\d*))?(hh|h|ll|l|L|z)?([a-zA-Z%])/.exec(String.fromCharCode(...f.slice(i, i + 40)));
      if (!m) { warn(line, 'spurious trailing %', '% 後面少了型態字元。要印出 % 本身請寫 %%。', 'format'); o.push(37); continue; }
      i += m[0].length - 1;
      let fl = m[1], w = m[2] === '*' ? next('*', 'int').v : +(m[2] || 0), pr = m[3] === undefined ? -1 : m[3] === '*' ? next('*', 'int').v : +(m[3] || 0);
      if (w < 0) { fl += '-'; w = -w; }
      if (w > 60000 || o.length > 60000 || (pr > 60000 && m[5] !== 's')) crash('output limit', '輸出太多了。檢查 printf 的欄寬和小數位數，是不是寫得太大。', 'format');
      const c = m[5], h = x => fl.includes(x); let s, sign = '', num = false;
      if (c === '%') { o.push(37); continue; }
      if ('diuoxX'.includes(c)) {
        const x = next(c, 'int'); num = pr < 0;
        let v = x.t.k === 'flt' ? bits(x.v).getInt32(0, true) : x.v | 0;
        if (m[4] === 'h') v = 'di'.includes(c) ? v << 16 >> 16 : v & 65535;
        if (m[4] === 'hh') v = 'di'.includes(c) ? v << 24 >> 24 : v & 255;
        if ('di'.includes(c)) { sign = v < 0 ? '-' : h('+') ? '+' : h(' ') ? ' ' : ''; s = String(Math.abs(v)); }
        else { v = v >>> 0; s = v.toString(c === 'o' ? 8 : c === 'u' ? 10 : 16); if (c === 'X') s = s.toUpperCase(); }
        if (pr >= 0) s = pr === 0 && v === 0 ? '' : s.padStart(pr, '0');
        if (h('#') && c === 'o' && s[0] !== '0') s = '0' + s;
        if (h('#') && 'xX'.includes(c) && v) sign = '0' + c;
      } else if ('feEgG'.includes(c)) {
        const x = next(c, 'flt'); num = true; let v = x.v;
        if (x.t.k !== 'flt') { const d = new DataView(new ArrayBuffer(8)); d.setInt32(0, x.v | 0, true); v = d.getFloat64(0, true); }
        sign = v < 0 || Object.is(v, -0) ? '-' : h('+') ? '+' : h(' ') ? ' ' : ''; v = Math.abs(v); const P = pr < 0 ? 6 : pr;
        if (!isFinite(v)) { s = isNaN(v) ? 'nan' : 'inf'; num = false; }
        else if (c === 'f') s = fixed(v, P);
        else if (c === 'e' || c === 'E') s = expo(v, P);
        else { const q = P || 1, e = v ? +v.toExponential(q - 1).split('e')[1] : 0; s = e < -4 || e >= q ? expo(v, q - 1) : fixed(v, q - 1 - e); if (!h('#') && s.includes('.')) s = s.replace(/\.?0+(e|$)/, '$1'); }
        if (h('#') && 'feE'.includes(c) && P === 0) s = s.replace(/(e|$)/i, '.$1');
        if (c === 'E' || c === 'G') s = s.toUpperCase();
      } else if (c === 'c') { const x = next(c, 'int'); s = [x.v & 255]; }
      else if (c === 's') {
        const x = next(c, 'ptr');
        if (x.t.k !== 'ptr') crash('Segmentation fault', '程式當掉了：%s 要配字串，這裡給的不是字串。', 'format');
        s = cstr(x.v); if (pr >= 0) s = s.slice(0, pr);
      } else if (c === 'p') { const x = next(c); s = (x.v >>> 0).toString(16).toUpperCase().padStart(16, '0'); }
      else { warn(line, "unknown conversion type character '" + c + "' in format", '沒有 %' + c + ' 這種格式。', 'format'); s = c; }
      if (typeof s === 'string') s = utf8(s);
      const sg = utf8(sign), pad = Math.max(0, w - s.length - sg.length);
      if (h('-')) o.push(...sg, ...s, ...Array(pad).fill(32));
      else if (h('0') && num) o.push(...sg, ...Array(pad).fill(48), ...s);
      else o.push(...Array(pad).fill(32), ...sg, ...s);
    }
    if (n < a.length) warn(line, 'too many arguments for format', '給的資料比 % 的數量多，多的不會印出來。', 'format');
    return o;
  };
  /* scanf */
  const scan = (a, F = IN) => {
    const f = String.fromCharCode(...cstr(a[0].v)), B = F.f.b; let n = 1, got = 0, i = 0;
    const ws = c => c === 32 || (c >= 9 && c <= 13), skip = () => { while (F.p < B.length && ws(B[F.p])) F.p++; };
    const eof = () => F.p >= B.length && (F.eof = 1, true);
    while (i < f.length) {
      if (/\s/.test(f[i])) { skip(); i++; continue; }
      if (f[i] !== '%') { skip(); if (eof()) return got || -1; if (B[F.p] !== f.charCodeAt(i)) return got; F.p++; i++; continue; }
      const m = /^%(\*)?(\d+)?(hh|h|ll|l|L)?([a-zA-Z%])/.exec(f.slice(i));
      if (!m) crash('invalid scanf format', 'scanf 的格式字串有錯。注意 scanf 不能寫 %.2f 這種精確度。', 'format');
      i += m[0].length; const c = m[4], W = m[2] ? +m[2] : Infinity;
      let dst = null;
      const chkdst = want => {
        if (m[1]) return;
        if (n >= a.length) crash("format '%" + c + "' expects a matching argument", 'scanf 的 %' + c + ' 沒有對應的變數。', 'format');
        dst = a[n++];
        if (dst.t.k !== 'ptr') {
          warn(line, "format '%" + (m[3] || '') + c + "' expects argument of type '" + want.name + " *', but argument " + n + " has type '" + dst.t.name + "'", 'scanf 需要變數的「位址」，變數前面要加 &。', 'amp');
          crash('Segmentation fault', '程式當掉了：scanf 拿到的是變數的值，不是位址。變數前面少了 &。', 'amp');
        }
        if (want.k !== dst.t.to.k || want.size !== dst.t.to.size) if (dst.t.to.k !== 'arr')
          warn(line, "format '%" + (m[3] || '') + c + "' expects argument of type '" + want.name + " *', but argument " + n + " has type '" + dst.t.name + "'", '%' + (m[3] || '') + c + ' 讀進來的是 ' + want.name + '，但變數的型態是 ' + dst.t.to.name + '。' + (dst.t.to === T.double ? 'double 要用 %lf。' : ''), 'scanfType');
      };
      if (c === 'c') { chkdst(T.char); if (eof()) return got || -1; const ch = B[F.p++]; if (dst) { store(T.char, dst.v, ch); got++; } continue; }
      if (c === '%') { skip(); if (B[F.p] !== 37) return got; F.p++; continue; }
      const ty = 'feEgG'.includes(c) ? (m[3] === 'l' ? T.double : T.float) : c === 's' ? T.char : m[3] === 'h' ? T.short : m[3] === 'hh' ? T.char : T.int;
      chkdst(ty); skip(); if (eof()) return got || -1;
      let s = '', k = F.p; while (k < B.length && !ws(B[k]) && s.length < W) s += String.fromCharCode(B[k++]); if (k >= B.length && s.length < W) F.eof = 1;
      if (c === 's') { F.p = k; if (dst) { room(dst.v, s.length + 1, 'scanf'); for (let q = 0; q < s.length; q++) store(T.char, dst.v + q, s.charCodeAt(q)); store(T.char, dst.v + s.length, 0); got++; } continue; }
      const re = { d: /^[+-]?\d+/, u: /^[+-]?\d+/, i: /^[+-]?(0[xX][0-9a-fA-F]+|\d+)/, o: /^[+-]?[0-7]+/, x: /^[+-]?(0[xX])?[0-9a-fA-F]+/, X: /^[+-]?(0[xX])?[0-9a-fA-F]+/ }[c] || /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/;
      const q = re.exec(s); if (!q || q[0].length < s.length) F.eof = 0; if (!q) return got;
      F.p += q[0].length;
      const v = c === 'o' ? parseInt(q[0], 8) : 'xX'.includes(c) ? parseInt(q[0], 16) : c === 'i' && /^[+-]?0\d/.test(q[0]) ? parseInt(q[0], 8) : Number(q[0]);
      if (dst) { store(ty, dst.v, ty.k === 'flt' ? v : v | 0); got++; }
    }
    return got;
  };
  /* 變數快照 */
  const peek = a => { const b = []; if (a < 4096) return ''; for (; b.length < 25; a++) { if (a >= MEM || !ok[a]) return ''; if (!u8[a]) return '"' + new TextDecoder().decode(new Uint8Array(b)) + '"'; b.push(u8[a]); } return '"' + new TextDecoder().decode(new Uint8Array(b.slice(0, 22))) + '…"'; };
  const fmt = (t, a) => {
    if (t.k === 'struct') return '{' + t.fields.map(f => { const x = fmt(f.t, a + f.off); return f.n + ': ' + (x === null ? '?' : x); }).join(', ') + '}';
    if (t.k === 'arr') {
      if (t.of.k === 'int' && t.of.size === 1) { if (!ok[a]) return null; const b = []; for (let i = 0; i < t.n && u8[a + i]; i++) b.push(u8[a + i]); return '"' + new TextDecoder().decode(new Uint8Array(b)) + '"'; }
      const r = []; for (let i = 0; i < Math.min(t.n, 12); i++) { const x = fmt(t.of, a + i * t.of.size); r.push(x === null ? '?' : x); } return '{' + r.join(', ') + (t.n > 12 ? ', …' : '') + '}';
    }
    if (!ok[a]) return null;
    const v = load(t, a);
    if (t.k === 'ptr') return v ? (t.to === T.file && streams.has(v) ? '→ ' + streams.get(v).name + (streams.get(v).open ? '' : '（已關閉）') : t.to.k === 'int' && t.to.size === 1 && peek(v)) || '0x' + v.toString(16) : 'NULL';
    if (t.k === 'flt') return String(t.size === 4 ? +v.toPrecision(7) : v);
    if (t.size === 1) return v >= 32 && v < 127 ? "'" + String.fromCharCode(v) + "' (" + v + ')' : String(v);
    return String(v);
  };
  const ch1 = a => !ok[a] ? null : u8[a] === 0 ? '\\0' : u8[a] === 32 ? '␣' : u8[a] === 10 ? '\\n' : u8[a] > 32 && u8[a] < 127 ? String.fromCharCode(u8[a]) : String(u8[a]);
  const items = (t, a) => t.k === 'arr' && isNum(t.of) && t.n <= 40 ? Array.from({ length: t.n }, (_, i) => t.of.k === 'int' && t.of.size === 1 ? ch1(a + i) : fmt(t.of, a + i * t.of.size)) : undefined;
  const grid = (t, a) => t.k === 'arr' && t.of.k === 'arr' && isNum(t.of.of) && t.n <= 12 && t.of.n <= 24 ? Array.from({ length: t.n }, (_, i) => items(t.of, a + i * t.of.size)) : undefined;
  const heap = () => blocks.length < 2 ? undefined : blocks.slice(1).filter(b => !b.freed).slice(0, 60).map(b => {
    const t = b.ty;
    if (t && t.k === 'struct' && t.fields && b.size < 2 * t.size) return { a: b.a, size: b.size, type: t.name, fields: t.fields.map(f => ({ n: f.n, val: fmt(f.t, b.a + f.off), to: f.t.k === 'ptr' && ok[b.a + f.off] ? load(f.t, b.a + f.off) : undefined, self: f.t.k === 'ptr' && f.t.to === t })) };
    if (t && isNum(t)) return { a: b.a, size: b.size, type: t.name, items: Array.from({ length: Math.min(40, Math.floor(b.size / t.size)) }, (_, i) => fmt(t, b.a + i * t.size)) };
    return { a: b.a, size: b.size, type: t ? t.name : '', fields: [] };
  });
  /* 結構裡的指標成員也算「指得到」，例如 head.next 或 head->next */
  const refs = (t, a) => { const v = t.k === 'ptr' && t.to.k === 'struct' && ok[a] ? load(t, a) : 0, s = t.k === 'struct' ? t : v > 0 && v < HEAP ? t.to : null, at = t.k === 'struct' ? a : v; return s && s.fields ? s.fields.filter(f => f.t.k === 'ptr' && ok[at + f.off]).map(f => ({ n: (t.k === 'struct' ? '.' : '->') + f.n, to: load(f.t, at + f.off) })).filter(x => x.to) : undefined; };
  const vars = () => {
    const r = [], f = frames[frames.length - 1], add = (n, o) => r.push({ name: n, type: o.ty.name, size: o.ty.size, addr: o.a, val: fmt(o.ty, o.a), k: o.ty.k, items: items(o.ty, o.a), rows: grid(o.ty, o.a), to: o.ty.k === 'ptr' && ok[o.a] ? load(o.ty, o.a) : undefined, refs: refs(o.ty, o.a) });
    for (const n in G) add(n, G[n]);
    if (f) f.sc.forEach(s => { for (const n in s) add(n, s[n]); });
    return r;
  };
  const disk = () => FS.size ? [...FS].map(([n, f]) => ({ n, t: new TextDecoder().decode(new Uint8Array(f.b)) })) : undefined;
  const snap = L => { line = L; if (++stepsN > MAX) crash('time limit', '程式跑太久了，可能是無窮迴圈。檢查迴圈的條件會不會變成假。', 'infinite'); if (steps.length < SNAP) steps.push({ line: L, fn: frames.length ? frames[frames.length - 1].name : '', out: out.length, vars: vars(), heap: heap(), files: disk() }); };
  /* 宣告 */
  const mkInit = (t, a, e) => {
    if (t.k === 'arr') {
      if (e.t === 'str' && t.of.size === 1) { for (let i = 0; i < t.n; i++) store(t.of, a + i, e.v[i] || 0); if (e.v.length > t.n) warn(line, 'initializer-string for array of chars is too long', '字串比陣列長，放不下。', 'array'); return; }
      if (!e.list) crash('invalid initializer', '陣列要用 { } 或字串來設定初值。', 'array');
      ok.fill(1, a, a + t.size); u8.fill(0, a, a + t.size);
      if (t.of.k === 'arr' && !e.list.some(x => x.list || x.t === 'str')) { let b = t.of; while (b.k === 'arr') b = b.of; e.list.forEach((x, i) => { if ((i + 1) * b.size <= t.size) store(b, a + i * b.size, conv(ev(x), b).v); }); return; }
      if (e.list.length > t.n) warn(line, 'excess elements in array initializer', '初值的個數比陣列的格子多。', 'array');
      e.list.slice(0, t.n).forEach((x, i) => mkInit(t.of, a + i * t.of.size, x));
      return;
    }
    if (t.k === 'struct' && e.list) { ok.fill(1, a, a + t.size); u8.fill(0, a, a + t.size); if (e.list.length > t.fields.length) warn(line, 'excess elements in struct initializer', '初值的個數比結構的成員多。', 'type'); e.list.slice(0, t.un ? 1 : t.fields.length).forEach((x, i) => mkInit(t.fields[i].t, a + t.fields[i].off, x)); return; }
    if (e.list) e = e.list[0];
    const x = conv(ev(e), t); store(t, a, x.v, x);
  };
  const decl = (s, sc) => s.ds.forEach(d => {
    line = d.line; if (d.ext && !d.init) return; let t = d.ty;
    const ns = d.d.map((x, i) => { if (x === null) { if (i || !d.init) crash('array size missing in \'' + d.name + '\'', '陣列沒有寫大小。', 'array'); if (d.init.t === 'str') return d.init.v.length + 1; let per = 1; if (d.d.length > 1 && !d.init.list.some(q => q.list)) per = d.d.slice(1).reduce((m, q) => m * ev(q).v, 1); return Math.ceil(d.init.list.length / per); } const v = ev(x); if (v.t.k !== 'int' || v.v <= 0) crash('size of array is invalid', '陣列大小必須是正整數。', 'array'); return v.v; });
    for (let i = ns.length - 1; i >= 0; i--) t = arr(t, ns[i]);
    if (t.k === 'struct' && !t.fields) crash("storage size of '" + d.name + "' isn't known", t.name + ' 還沒有定義。', 'type');
    if (d.st) { if (statics.has(d)) { sc[d.name] = { ty: t, a: statics.get(d) }; return; } lit = (lit + 7) & ~7; const q = lit; lit += t.size; statics.set(d, q); u8.fill(0, q, q + t.size); ok.fill(1, q, q + t.size); sc[d.name] = { ty: t, a: q }; if (d.init) mkInit(t, q, d.init); return; }
    const a = alloc(t.size); ok.fill(0, a, a + t.size); sc[d.name] = { ty: t, a };
    if (d.init) mkInit(t, a, d.init);
  });
  const st = s => {
    switch (s.t) {
      case 'block': { scope().push(Object.create(null)); try { s.b.forEach(st); } finally { scope().pop(); } return; }
      case 'empty': return;
      case 'decl': snap(s.line); return decl(s, scope()[scope().length - 1]);
      case 'expr': snap(s.line); ev(s.e); return;
      case 'if': snap(s.line); if (ev(s.c).v) st(s.a); else if (s.b) st(s.b); return;
      case 'while': for (;;) { snap(s.line); if (!ev(s.c).v) return; if (loop(s.s)) return; }
      case 'do': do { if (loop(s.s)) return; snap(s.line); } while (ev(s.c).v); return;
      case 'for': {
        scope().push(Object.create(null));
        try { if (s.a) st(s.a); for (;;) { snap(s.line); if (s.c && !ev(s.c).v) return; if (loop(s.s)) return; line = s.line; if (s.u) ev(s.u); } }
        finally { scope().pop(); }
      }
      case 'switch': {
        snap(s.line); const v = ev(s.c).v; let i = s.b.findIndex(x => x.cs && ev(x.cs).v === v); if (i < 0) i = s.b.findIndex(x => x.df); if (i < 0) return;
        scope().push(Object.create(null));
        try { for (; i < s.b.length; i++) if (!s.b[i].cs && !s.b[i].df) st(s.b[i]); } catch (x) { if (x !== BRK) throw x; } finally { scope().pop(); }
        return;
      }
      case 'break': snap(s.line); throw BRK;
      case 'continue': snap(s.line); throw CNT;
      case 'return': snap(s.line); throw new Ret(s.e ? ev(s.e) : null);
    }
  };
  const loop = s => { const d = scope().length; try { st(s); } catch (x) { scope().length = d; if (x === BRK) return true; if (x !== CNT) throw x; } return false; };

  let err = null, ret = 0, last = [];
  const text = n => new TextDecoder().decode(new Uint8Array(n === undefined ? out : out.slice(0, n)));
  try {
    frames.push({ name: '', sc: [Object.create(null)] });
    ast.globals.forEach(g => { decl(g, G); for (const d of g.ds) if (!d.init && !d.ext) { const o = G[d.name]; u8.fill(0, o.a, o.a + o.ty.size); ok.fill(1, o.a, o.a + o.ty.size); } });
    frames.pop();
    const fr = { name: 'main', sc: [Object.create(null)] }; frames.push(fr);
    if (ast.funcs.main.ps.length) {   // 命令列參數
      const av = (opt.args && opt.args.length ? opt.args : ['main']).map(x => { const b = utf8(x).concat(0), a = cell(b.length); u8.set(b, a); return a; }), tb = cell(av.length * 8 + 8); av.concat(0).forEach((a, i) => { dv.setUint32(tb + i * 8, a, true); dv.setUint32(tb + i * 8 + 4, 0, true); });
      ast.funcs.main.ps.forEach((q, i) => { if (!q.name) return; const a = alloc(q.ty.size); fr.sc[0][q.name] = { ty: q.ty, a }; store(q.ty, a, i === 0 ? av.length : tb); });
    }
    try { ast.funcs.main.body.b.forEach(st); } catch (x) { if (x instanceof Ret) ret = x.v ? x.v.v : 0; else if (x instanceof Exit) ret = x.v; else throw x; }
    last = vars();
  } catch (x) {
    if (x instanceof CErr) err = x; else if (x instanceof RangeError) err = new CErr(line, 'stack overflow', '函式呼叫太多層。是不是遞迴沒有停止條件？', 'recursion'); else throw x;
    try { last = vars(); } catch (_) { last = []; }
  }
  steps.push({ line: 0, fn: '', out: out.length, vars: last, heap: heap(), files: disk(), end: 1 });
  steps.forEach(s => { s.text = text(s.out); });
  return { out: text(), steps, err, ret, ops: stepsN, leaks: blocks.slice(1).filter(b => !b.freed).length, vars: last, files: disk(), truncated: steps.length > SNAP };
}

function run(src, opt) {
  opt = opt || {};
  const warnings = [], warn = (line, en, zh, tag) => { if (!warnings.some(w => w.line === line && w.en === en)) warnings.push({ line, en, zh, tag }); };
  const E = x => ({ line: x.line, en: x.en, zh: x.zh, tag: x.tag });
  let ast;
  try { const l = lex(src.replace(/\r/g, '')); ast = parse(l.toks); check(ast, l.incs, warn); }
  catch (x) { if (!(x instanceof CErr)) throw x; return { phase: 'compile', error: E(x), warnings, out: '', steps: [], vars: [] }; }
  const r = exec(ast, opt, warn);
  return { phase: r.err ? 'run' : 'done', error: r.err ? E(r.err) : null, warnings, out: r.out, steps: r.steps, vars: r.vars, ret: r.ret, ops: r.ops, leaks: r.leaks, files: r.files };
}
root.CVM = { run };
if (typeof module !== 'undefined') module.exports = root.CVM;
})(typeof window !== 'undefined' ? window : globalThis);
