#!/usr/bin/env node
// Testes do portal sem navegador: carrega portal/js/*.js com um DOM mínimo e executa um arquivo de teste.
// Uso: node tests/run.js tests/games.test.js   (cada teste devolve um array de linhas; linhas com "ERRO" fazem o teste falhar)
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.resolve(__dirname, '..');
class El {
  constructor(t) { this.tagName = t; this.children = []; this.style = {}; this.attrs = {}; this._cls = new Set(); this.listeners = {}; this.parentNode = null; this._t = ''; this.value = ''; this.dataset = {}; }
  get classList() { const s = this._cls; return { toggle: (c, f) => (f ? s.add(c) : s.delete(c)), add: c => s.add(c), remove: c => s.delete(c), contains: c => s.has(c) }; }
  set className(v) { this._cls = new Set(String(v).split(' ')); } get className() { return [...this._cls].join(' '); }
  setAttribute(k, v) { this.attrs[k] = v; } append(...c) { c.forEach(x => { if (x == null) return; if (typeof x === 'string') { const t = new El('#text'); t._t = x; x = t; } x.parentNode = this; this.children.push(x); }); }
  appendChild(c) { this.append(c); return c; } prepend(c) { c.parentNode = this; this.children.unshift(c); }
  set innerHTML(v) { this.children = []; this._h = v; } get innerHTML() { return this._h || ''; }
  set textContent(v) { this._t = v; this.children = []; } get textContent() { return this._t + this.children.map(c => c.textContent).join(''); }
  addEventListener(e, f) { this.listeners[e] = f; } querySelector() { return new El('x'); } closest() { return null; } setPointerCapture() {}
  getBoundingClientRect() { return { left: 0, top: 0, width: 760, height: 420 }; } getContext() { return new Proxy(function () {}, { get: () => () => {}, set: () => true }); }
  contains() { return true; } play() { return Promise.resolve(); } pause() {} focus() {} remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(c => c !== this); }
  set onclick(f) { this.listeners.click = f; } get onclick() { return this.listeners.click; } set onchange(f) { this.listeners.change = f; } set onpointerdown(f) {} set onpointermove(f) {} set onpointerup(f) {}
}
const els = {}, doc = { querySelector: s => els[s] || (els[s] = new El(s)), createElement: t => new El(t), createTextNode: t => { const e = new El('#text'); e._t = t; return e; }, documentElement: new El('html'), body: new El('body'), addEventListener() {}, getElementById: () => null };
doc.body.contains = () => true;
const store = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => delete m[k] }; };
Object.assign(global, { Node: El, document: doc, localStorage: store(), sessionStorage: store(), getComputedStyle: () => ({ getPropertyValue: () => '#123456' }), IntersectionObserver: class { observe() {} }, Image: class {}, window: global,
  speechSynthesis: undefined, location: { search: process.env.APP_MODE ? '?app=1' : '', protocol: 'http:' }, __MSG: [], el: El });
let n = 0; global.requestAnimationFrame = f => { if (n++ < 80) f(); };
global.addEventListener = (t, f) => { if (t === 'message') __MSG.push(f); }; global.removeEventListener = (t, f) => { const i = __MSG.indexOf(f); if (i >= 0) __MSG.splice(i, 1); };
global.URL.createObjectURL = () => 'blob:x';
global.find = (e, f) => { if (f(e)) return e; for (const c of e.children) { const r = global.find(c, f); if (r) return r; } return null; };
global.all = (e, f, o = []) => { if (f(e)) o.push(e); e.children.forEach(c => global.all(c, f, o)); return o; };
const js = ['config', 'i18n', 'sample', 'protocols', 'modules', 'api', 'app', 'pwa'].map(f => fs.readFileSync(path.join(root, 'portal/js', f + '.js'), 'utf8')).join('\n');
const test = fs.readFileSync(path.resolve(process.argv[2]), 'utf8');
vm.runInThisContext(js + '\n;globalThis.__run=async()=>{await new Promise(r=>setTimeout(r,60));const out=globalThis.__out=[];\n' + test + '\nreturn out;};');
setTimeout(async () => { let o; try { o = await global.__run(); } catch (e) { o = [...(global.__out || []), 'ERRO ' + e.stack.split('\n').slice(0, 3).join(' | ')]; }
  o.forEach(x => console.log(x)); const bad = o.filter(x => /ERRO|FALHA/.test(x)).length; console.log(bad ? `\n${bad} falha(s)` : '\ntodos os testes passaram'); process.exit(bad ? 1 : 0); }, 200);
