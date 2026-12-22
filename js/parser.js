// Safe math parser (no eval). Case-sensitive, supports implicit multiplication.
const MathParser = (() => {
  const FUNCS = { sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, log: Math.log10, sin: Math.sin, cos: Math.cos, tan: Math.tan, abs: Math.abs };
  const CONSTS = { pi: Math.PI, e: Math.E };
  const ALIASES = { 'π': 'pi', 'ε0': 'eps0', 'ε_0': 'eps0', 'epsilon0': 'eps0', 'epsilon_0': 'eps0', 'μ0': 'mu0', 'µ0': 'mu0', 'mu_0': 'mu0', 'λ': 'lambda', 'σ': 'sigma', 'ρ': 'rho', 'τ': 'tau' };
  const TEX = { pi: '\\pi', eps0: '\\varepsilon_0', mu0: '\\mu_0', lambda: '\\lambda', sigma: '\\sigma', rho: '\\rho', tau: '\\tau' };

  function tokenize(src, vars) {
    let s = src.replace(/×|·/g, '*').replace(/−/g, '-').replace(/÷/g, '/').replace(/\*\*/g, '^');
    for (const [from, to] of Object.entries(ALIASES)) s = s.split(from).join(to);
    const names = [...vars, ...Object.keys(FUNCS), ...Object.keys(CONSTS)].sort((a, b) => b.length - a.length);
    const out = [];
    let i = 0;
    while (i < s.length) {
      const rest = s.slice(i);
      if (/^\s/.test(rest)) { i++; continue; }
      const num = rest.match(/^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/);
      if (num) { out.push({ t: 'num', v: Number(num[0]) }); i += num[0].length; continue; }
      const name = names.find(n => rest.startsWith(n));
      if (name) { out.push({ t: FUNCS[name] ? 'func' : 'name', v: name }); i += name.length; continue; }
      // "3.5 x 10^4"
      if (/^x\s*10/i.test(rest) && out.length && out[out.length - 1].t === 'num') { out.push({ t: '*' }); i++; continue; }
      if ('+-*/^()'.includes(rest[0])) { out.push({ t: rest[0] }); i++; continue; }
      throw new Error(`I don't recognize "${rest[0]}"`);
    }
    return out;
  }

  function parse(src, vars = []) {
    const tok = tokenize(src, vars);
    let p = 0;
    const peek = () => tok[p] && tok[p].t;
    const eat = t => { if (peek() !== t) throw new Error(`Expected "${t}"`); return tok[p++]; };

    function sum() {
      let a = product();
      while (peek() === '+' || peek() === '-') { const op = tok[p++].t; a = { op, a, b: product() }; }
      return a;
    }
    function product() {
      let a = unary();
      for (;;) {
        const t = peek();
        if (t === '*' || t === '/') { p++; a = { op: t, a, b: unary() }; }
        else if (t === 'num' || t === 'name' || t === 'func' || t === '(') a = { op: '*', a, b: power() };
        else return a;
      }
    }
    function unary() {
      if (peek() === '-') { p++; return { op: 'neg', a: unary() }; }
      if (peek() === '+') { p++; return unary(); }
      return power();
    }
    function power() {
      const a = atom();
      if (peek() === '^') { p++; return { op: '^', a, b: unary() }; }
      return a;
    }
    function atom() {
      const t = tok[p];
      if (!t) throw new Error('The expression is incomplete');
      if (t.t === 'num') { p++; return { op: 'num', v: t.v }; }
      if (t.t === 'name') { p++; return { op: 'name', v: t.v }; }
      if (t.t === 'func') { p++; eat('('); const a = sum(); eat(')'); return { op: 'func', v: t.v, a }; }
      if (t.t === '(') { p++; const a = sum(); eat(')'); return a; }
      throw new Error(`Unexpected "${t.t}"`);
    }

    const tree = sum();
    if (p < tok.length) throw new Error('Check your parentheses');
    return tree;
  }

  function evaluate(n, scope = {}) {
    const ev = x => evaluate(x, scope);
    switch (n.op) {
      case 'num': return n.v;
      case 'name': return Object.prototype.hasOwnProperty.call(scope, n.v) ? scope[n.v] : CONSTS[n.v];
      case 'neg': return -ev(n.a);
      case 'func': return FUNCS[n.v](ev(n.a));
      case '+': return ev(n.a) + ev(n.b);
      case '-': return ev(n.a) - ev(n.b);
      case '*': return ev(n.a) * ev(n.b);
      case '/': return ev(n.a) / ev(n.b);
      case '^': return Math.pow(ev(n.a), ev(n.b));
    }
  }

  function toTex(n) {
    const wrap = (x, ops) => ops.includes(x.op) ? `\\left(${toTex(x)}\\right)` : toTex(x);
    switch (n.op) {
      case 'num': return String(n.v).replace(/e\+?(-?\d+)/, '\\times 10^{$1}');
      case 'name': return TEX[n.v] || n.v.replace(/^([A-Za-z])(\w+)$/, '$1_{$2}');
      case 'neg': return '-' + wrap(n.a, ['+', '-']);
      case 'func': return n.v === 'sqrt' ? `\\sqrt{${toTex(n.a)}}` : `\\mathrm{${n.v}}\\left(${toTex(n.a)}\\right)`;
      case '+': return `${toTex(n.a)}+${toTex(n.b)}`;
      case '-': return `${toTex(n.a)}-${wrap(n.b, ['+', '-'])}`;
      case '*': return `${wrap(n.a, ['+', '-'])}${n.b.op === 'num' ? '\\cdot ' : '\\,'}${wrap(n.b, ['+', '-', 'neg'])}`;
      case '/': return `\\frac{${toTex(n.a)}}{${toTex(n.b)}}`;
      case '^': return `{${wrap(n.a, ['+', '-', '*', '/', '^', 'neg'])}}^{${toTex(n.b)}}`;
    }
  }

  // A plain number such as 1,500 or 3.5x10^-6. Returns NaN if it can't be read.
  function number(input) {
    let s = input.trim();
    if (/^-?\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) s = s.replace(/,/g, '');
    try { return evaluate(parse(s)); } catch { return NaN; }
  }

  // Compare two expressions at many random positive points.
  function equivalent(tree, correct, vars) {
    let tested = 0;
    for (let i = 0; i < 30 && tested < 8; i++) {
      const scope = {};
      vars.forEach(v => scope[v] = 0.5 + Math.random() * 2.5);
      const want = correct(scope);
      if (!Number.isFinite(want)) continue;
      const got = evaluate(tree, scope);
      if (!Number.isFinite(got) || Math.abs(got - want) > 1e-6 * (Math.abs(want) || 1)) return false;
      tested++;
    }
    return tested >= 5;
  }

  return { parse, evaluate, toTex, number, equivalent };
})();
