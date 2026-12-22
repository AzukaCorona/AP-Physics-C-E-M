/* Extra question formats. Each one provides:
     init(part, p)          saved answer state for a new question
     render(part, s, p, i)  HTML (s.data holds the answer, s.done locks it)
     grade(part, s, p)      { error } | { ok, why }
     solve(part, p)         the correct answer state, shown by "Show answer"
     act(part, s, p, name, el)  handles a control with data-x="name"; true means redraw */
const Formats = (() => {
  const shuffle = a => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const indices = n => Array.from({ length: n }, (_, i) => i);
  const same = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b), 1e-30);
  const attr = (i, name, arg) => `data-x="${name}" data-part="${i}"${arg === undefined ? '' : ` data-arg="${arg}"`}`;
  const lock = s => s.done ? 'disabled' : '';
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  /* ---------- ranking (ties allowed) and ordering steps ---------- */
  function listRender(items, s, i, ties) {
    const { order, tied } = s.data;
    return `<p><small>${ties ? 'Greatest at the top. Mark any ties.' : 'First step at the top.'}</small></p><ol class="rank">` + order.map((n, pos) => `
      <li class="${ties && tied[pos] ? 'tied' : ''}">
        <span class="rank-text">${items[n].text}</span>
        ${ties && pos ? `<button class="outline" ${attr(i, 'tie', pos)} aria-pressed="${!!tied[pos]}" ${lock(s)}>= above</button>` : ''}
        <button class="outline" ${attr(i, 'up', pos)} aria-label="Move up" ${pos === 0 || s.done ? 'disabled' : ''}>▲</button>
        <button class="outline" ${attr(i, 'down', pos)} aria-label="Move down" ${pos === order.length - 1 || s.done ? 'disabled' : ''}>▼</button>
      </li>`).join('') + '</ol>';
  }
  function listAct(s, name, el) {
    const pos = Number(el.dataset.arg), { order, tied } = s.data;
    if (name === 'tie') tied[pos] = !tied[pos];
    else {
      const other = pos + (name === 'up' ? -1 : 1);
      [order[pos], order[other]] = [order[other], order[pos]];
      tied.fill(false);
    }
    return true;
  }
  const sorted = items => indices(items.length).sort((a, b) => items[b].value - items[a].value);
  const rankRight = (items, data) => data.order.every((n, pos) => {
    if (!pos) return true;
    const above = items[data.order[pos - 1]].value, here = items[n].value;
    return same(above, here) ? !!data.tied[pos] : above > here && !data.tied[pos];
  });

  const rank = {
    init(part, p) {
      const items = part.items(p);
      let data;
      do data = { order: shuffle(indices(items.length)), tied: items.map(() => false) }; while (rankRight(items, data));
      return data;
    },
    render: (part, s, p, i) => listRender(part.items(p), s, i, true),
    grade: (part, s, p) => ({ ok: rankRight(part.items(p), s.data), why: 'Not quite. Compare the items two at a time, and check for ties.' }),
    solve(part, p) {
      const items = part.items(p), order = sorted(items);
      return { order, tied: order.map((n, pos) => pos > 0 && same(items[n].value, items[order[pos - 1]].value)) };
    },
    act: (part, s, p, name, el) => listAct(s, name, el)
  };

  // items(p) are listed in the correct order.
  const order = {
    init(part, p) {
      const n = part.items(p).length;
      let o;
      do o = shuffle(indices(n)); while (o.every((v, k) => v === k));
      return { order: o, tied: [] };
    },
    render: (part, s, p, i) => listRender(part.items(p).map(text => ({ text })), s, i, false),
    grade: (part, s) => ({ ok: s.data.order.every((n, k) => n === k), why: 'Not quite. Think about what each step needs to have been done first.' }),
    solve: (part, p) => ({ order: indices(part.items(p).length), tied: [] }),
    act: (part, s, p, name, el) => listAct(s, name, el)
  };

  /* ---------- choose all that apply ---------- */
  const select = {
    init: (part, p) => ({ order: shuffle(indices(part.items(p).length)), picked: [] }),
    render(part, s, p, i) {
      const items = part.items(p);
      return '<p><small>Choose all that apply.</small></p>' + s.data.order.map(n => `
        <label class="choice ${s.done && items[n].correct ? 'right' : ''}">
          <input type="checkbox" ${attr(i, 'pick', n)} ${s.data.picked.includes(n) ? 'checked' : ''} ${lock(s)}><span>${items[n].text}</span></label>`).join('');
    },
    grade(part, s, p) {
      if (!s.data.picked.length) return { error: 'Choose at least one.' };
      const items = part.items(p);
      const extra = s.data.picked.find(n => !items[n].correct);
      const ok = extra === undefined && items.every((o, n) => !o.correct || s.data.picked.includes(n));
      return { ok, why: extra !== undefined ? `Not quite. ${items[extra].why || ''}` : 'Not quite. Something you need is missing.' };
    },
    solve: (part, p) => {
      const items = part.items(p);
      return { order: indices(items.length), picked: indices(items.length).filter(n => items[n].correct) };
    },
    act(part, s, p, name, el) {
      const n = Number(el.dataset.arg);
      s.data.picked = el.checked ? [...s.data.picked, n] : s.data.picked.filter(x => x !== n);
      return false;
    }
  };

  /* ---------- match each row to a choice (meter placement, for example) ---------- */
  const match = {
    init: () => ({ picked: {} }),
    render(part, s, p, i) {
      const choices = part.choices(p);
      return (part.figure ? part.figure(p) : '') + part.rows(p).map((row, r) => `
        <label class="match"><span>${row.label}</span>
          <select ${attr(i, 'match', r)} ${lock(s)}><option value="">Choose…</option>${choices.map((c, n) =>
            `<option value="${n}" ${s.data.picked[r] === n ? 'selected' : ''}>${c}</option>`).join('')}</select></label>`).join('');
    },
    grade(part, s, p) {
      const rows = part.rows(p);
      if (rows.some((_, r) => s.data.picked[r] === undefined)) return { error: 'Make a choice for every row.' };
      const bad = rows.find((row, r) => s.data.picked[r] !== row.answer);
      return { ok: !bad, why: `Not quite. ${bad?.why || ''}` };
    },
    solve: (part, p) => ({ picked: Object.fromEntries(part.rows(p).map((row, r) => [r, row.answer])) }),
    act(part, s, p, name, el) {
      const r = Number(el.dataset.arg);
      if (el.value === '') delete s.data.picked[r];
      else s.data.picked[r] = Number(el.value);
      return false;
    }
  };

  /* ---------- claim, evidence, reasoning. The first option in each list is correct. ---------- */
  const LABELS = ['Claim', 'Evidence', 'Reasoning'];
  const cer = {
    init: (part, p) => ({ orders: part.groups(p).map(g => shuffle(indices(g.length))), picked: {} }),
    render(part, s, p, i) {
      return part.groups(p).map((g, k) => `<fieldset><legend>${LABELS[k]}</legend>` + s.data.orders[k].map(n => `
        <label class="choice ${s.done && n === 0 ? 'right' : ''}">
          <input type="radio" name="cer-${i}-${k}" value="${n}" ${attr(i, 'cer', k)} ${s.data.picked[k] === n ? 'checked' : ''} ${lock(s)}><span>${g[n]}</span></label>`).join('') + '</fieldset>').join('');
    },
    grade(part, s, p) {
      const count = part.groups(p).length;
      if (indices(count).some(k => s.data.picked[k] === undefined)) return { error: 'Choose a claim, evidence and reasoning.' };
      const wrong = indices(count).filter(k => s.data.picked[k] !== 0).map(k => LABELS[k].toLowerCase());
      return { ok: !wrong.length, why: `Look again at your ${wrong.join(' and ')}.` };
    },
    solve: (part, p) => ({ orders: part.groups(p).map(g => indices(g.length)), picked: Object.fromEntries(part.groups(p).map((_, k) => [k, 0])) }),
    act(part, s, p, name, el) { s.data.picked[el.dataset.arg] = Number(el.value); return false; }
  };

  /* ---------- written response, self-checked. Never affects mastery. ---------- */
  const written = {
    init: () => ({ text: '', shown: false, ticked: [] }),
    render(part, s, p, i, stem) {
      let html = `<p><small>Self-checked. This part does not count toward mastery.</small></p>
        <textarea ${attr(i, 'text')} rows="5" aria-label="Your response" ${lock(s)}>${esc(s.data.text)}</textarea>`;
      if (!s.data.shown) return html + (s.done ? '' : `<div class="row"><button class="outline" ${attr(i, 'show')}>Compare with checklist</button></div>`);
      html += '<p><b>Does your response include…</b></p>' + part.checklist(p).map((c, n) => `
        <label class="choice"><input type="checkbox" ${attr(i, 'tick', n)} ${s.data.ticked.includes(n) ? 'checked' : ''} ${lock(s)}><span>${c}</span></label>`).join('');
      // Everything except the response, which is read from the box at click time so edits are included.
      const intro = ['I am studying AP Physics C: Electricity and Magnetism. Please give feedback on my written response.',
        'Say which checklist points I met or missed, point out any physics mistakes, and suggest one improvement. Do not just rewrite it for me.',
        '', `Situation: ${stem}`, `Question: ${part.prompt(p)}`, '', 'Checklist:', ...part.checklist(p).map(c => `- ${c}`), '', 'My response:']
        .join('\n').replace(/<[^>]+>/g, '');
      return html + `<div class="ai-help">
        <p><b>Want a second opinion from an AI?</b> This site does not grade or send your writing. The button only <b>copies</b> it, so you can paste it into an AI chatbot of your choice.</p>
        <ol><li>Press the button below.</li><li>Open any AI chatbot you use.</li><li>Paste into its message box and send.</li></ol>
        <button class="outline" data-copy="${esc(intro)}">Copy to paste into your own AI</button>
        <p class="copy-status" role="status"></p>
        <p><small>AI feedback can be wrong, so check it against your notes. It does not change your mastery.</small></p></div>`;
    },
    grade: (part, s) => s.data.shown ? { ok: true } : { error: 'Write your response, then compare it with the checklist.' },
    solve: () => ({ text: '', shown: true, ticked: [] }),
    act(part, s, p, name, el) {
      if (name === 'text') { s.data.text = el.value; return false; }
      if (name === 'tick') { const n = Number(el.dataset.arg); s.data.ticked = el.checked ? [...s.data.ticked, n] : s.data.ticked.filter(x => x !== n); return false; }
      if (!s.data.text.trim()) { s.message = 'Write something first.'; return true; }
      s.data.shown = true; s.message = '';
      return true;
    }
  };

  /* ---------- plot data points. axes(p) includes snap: [dx, dy]. ---------- */
  const near = (a, b, snap) => Math.abs(a[0] - b[0]) < snap[0] * 0.6 && Math.abs(a[1] - b[1]) < snap[1] * 0.6;
  const round = (v, step) => Number((Math.round(v / step) * step).toPrecision(10));
  const table = (heads, rows) => `<table class="data"><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

  function toggle(s, ax, x, y) {
    const pt = [round(x, ax.snap[0]), round(y, ax.snap[1])];
    if (pt[0] < ax.xRange[0] || pt[0] > ax.xRange[1] || pt[1] < ax.yRange[0] || pt[1] > ax.yRange[1]) return false;
    const at = s.data.points.findIndex(q => near(q, pt, ax.snap));
    if (at >= 0) s.data.points.splice(at, 1); else s.data.points.push(pt);
    return true;
  }
  const plot = {
    init: () => ({ points: [] }),
    render(part, s, p, i) {
      const ax = part.axes(p);
      return table([ax.xLabel, ax.yLabel], part.data(p)) +
        `<p><small>Click the grid to place a point. Click a point again to remove it. Points snap to steps of ${ax.snap[0]} across and ${ax.snap[1]} up.</small></p>
        <div class="plot" ${s.done ? '' : attr(i, 'place')}>${Graphs.svg({ ...ax, fn: () => NaN, points: s.data.points }, 'Plotting grid')}</div>` +
        (s.done ? '' : `<div class="row"><span>Or type:</span><input class="small" data-px aria-label="x value" placeholder="x"><input class="small" data-py aria-label="y value" placeholder="y">
          <button class="outline" ${attr(i, 'add')}>Add or remove point</button></div>`);
    },
    grade(part, s, p) {
      const want = part.data(p), ax = part.axes(p);
      if (s.data.points.length !== want.length) return { error: `Place exactly ${want.length} points. You have ${s.data.points.length}.` };
      return { ok: want.every(w => s.data.points.some(q => near(q, w, ax.snap))), why: 'At least one point is in the wrong place. Check each row of the table.' };
    },
    solve: (part, p) => ({ points: part.data(p).map(d => [...d]) }),
    act(part, s, p, name, el, event) {
      const ax = part.axes(p);
      if (name === 'add') {
        const row = el.closest('.row'), x = row.querySelector('[data-px]').value, y = row.querySelector('[data-py]').value;
        return x.trim() && y.trim() && !isNaN(x) && !isNaN(y) ? toggle(s, ax, Number(x), Number(y)) : false;
      }
      // Turn the click position back into data values.
      const svg = el.querySelector('svg'), r = svg.getBoundingClientRect(), b = Graphs.box;
      const vx = (event.clientX - r.left) / r.width * b.W, vy = (event.clientY - r.top) / r.height * b.H;
      return toggle(s, ax,
        ax.xRange[0] + (vx - b.L) / (b.W - b.L - b.R) * (ax.xRange[1] - ax.xRange[0]),
        ax.yRange[0] + (b.H - b.B - vy) / (b.H - b.T - b.B) * (ax.yRange[1] - ax.yRange[0]));
    }
  };

  /* ---------- linearize: pick axes, then fit a line with two sliders ----------
     columns(p): [names], data(p): rows, x(p)/y(p): [{label, f(row)}], accept: [[xIndex, yIndex]] */
  const top = values => {
    const max = Math.max(...values), mag = Math.pow(10, Math.floor(Math.log10(max)));
    return [1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12].find(m => m * mag >= max * 1.1) * mag;
  };
  function transformed(part, p, xi, yi) {
    const X = part.x(p)[xi], Y = part.y(p)[yi];
    const pts = part.data(p).map(row => [X.f(row), Y.f(row)]);
    const n = pts.length, sx = pts.reduce((a, q) => a + q[0], 0), sy = pts.reduce((a, q) => a + q[1], 0);
    const sxx = pts.reduce((a, q) => a + q[0] * q[0], 0), sxy = pts.reduce((a, q) => a + q[0] * q[1], 0);
    const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    return { X, Y, pts, slope, start: (sy - slope * sx) / n, xMax: top(pts.map(q => q[0])), yMax: top(pts.map(q => q[1])) };
  }
  // The sliders give the line's height at each edge as a fraction of the graph height.
  const fitted = (s, t) => (s.data.b - s.data.a) * t.yMax / t.xMax;
  function fitGraph(part, s, p) {
    const t = transformed(part, p, s.data.x, s.data.y), k = fitted(s, t);
    return Graphs.svg({ xLabel: t.X.label, yLabel: t.Y.label, xRange: [0, t.xMax], yRange: [0, t.yMax], points: t.pts, fn: x => s.data.a * t.yMax + k * x }, 'Your plot and line') +
      `<p>Slope of your line: <b>${Number(k.toPrecision(3))}</b></p>`;
  }
  const linearize = {
    init: () => ({ x: null, y: null, a: 0.5, b: 0.5 }),
    render(part, s, p, i) {
      const axis = (name, list) => `<label class="match"><span>${name === 'x' ? 'Horizontal' : 'Vertical'} axis</span><select ${attr(i, name)} ${lock(s)}>
        <option value="">Choose…</option>${list.map((o, n) => `<option value="${n}" ${s.data[name] === n ? 'selected' : ''}>${o.label}</option>`).join('')}</select></label>`;
      let html = table(part.columns(p), part.data(p)) + '<p><small>Choose axes that give a straight line, then fit it.</small></p>' + axis('x', part.x(p)) + axis('y', part.y(p));
      if (s.data.x === null || s.data.y === null) return html;
      const slider = (name, label) => `<label class="match"><span>${label}</span><input type="range" min="-0.2" max="1.2" step="0.002" value="${s.data[name]}" ${attr(i, name === 'a' ? 'lo' : 'hi')} ${lock(s)}></label>`;
      return html + `<div class="fit">${fitGraph(part, s, p)}</div>` + slider('a', 'Left end of line') + slider('b', 'Right end of line');
    },
    grade(part, s, p) {
      if (s.data.x === null || s.data.y === null) return { error: 'Choose both axes first.' };
      if (!part.accept.some(([x, y]) => x === s.data.x && y === s.data.y)) return { ok: false, why: 'Those axes do not give a straight-line relationship. Look at the equation linking the quantities.' };
      const t = transformed(part, p, s.data.x, s.data.y);
      return { ok: Math.abs(fitted(s, t) - t.slope) <= 0.06 * Math.abs(t.slope), why: 'Your axes work. Adjust the line so it passes through the middle of the points.' };
    },
    solve(part, p) {
      const [x, y] = part.accept[0], t = transformed(part, p, x, y);
      return { x, y, a: t.start / t.yMax, b: (t.start + t.slope * t.xMax) / t.yMax };
    },
    act(part, s, p, name, el) {
      if (name === 'x' || name === 'y') { s.data[name] = el.value === '' ? null : Number(el.value); return true; }
      s.data[name === 'lo' ? 'a' : 'b'] = Number(el.value);
      // Redraw only the graph, so the slider being dragged stays in place.
      el.closest('.part').querySelector('.fit').innerHTML = fitGraph(part, s, p);
      return false;
    }
  };

  // Works even after the part is finished, so it is separate from the answer controls.
  document.addEventListener('click', async e => {
    const button = e.target.closest('[data-copy]');
    if (!button) return;
    const box = button.closest('.ai-help'), status = box.querySelector('.copy-status');
    const text = `${button.dataset.copy}\n${button.closest('.part').querySelector('textarea').value.trim() || '(left blank)'}`;
    box.querySelector('.copy-fallback')?.remove();
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Copied. Nothing has been sent yet. Now paste it into your AI chatbot.';
    } catch {
      // Some browsers block copying, so show the text for copying by hand.
      status.textContent = 'Your browser blocked copying. Copy the selected text below, then paste it into your AI chatbot.';
      const manual = document.createElement('textarea');
      manual.className = 'copy-fallback';
      manual.rows = 8;
      manual.readOnly = true;
      manual.value = text;
      status.after(manual);
      manual.select();
    }
  });

  /* ---------- sketching with draggable points and shapes ----------
     axes(p): { xLabel, yLabel, xTicks: [labels], levels: [{ v, label }] }
     answer(p): one [startLevel, endLevel, shape] per section, between neighboring xTicks */
  const SHAPES = ['Straight', 'Curve: steep, then flattening', 'Curve: gentle, then steepening'];
  const CURVES = [t => t, t => (1 - Math.exp(-3 * t)) / (1 - Math.exp(-3)), t => (Math.exp(3 * t) - 1) / (Math.exp(3) - 1)];
  const SK = { W: 460, H: 300, L: 72, R: 20, T: 34, B: 42 };
  function frame(ax) {
    const vs = ax.levels.map(l => l.v), lo = Math.min(...vs), hi = Math.max(...vs), n = ax.xTicks.length - 1;
    return { n, X: x => SK.L + x / n * (SK.W - SK.L - SK.R), Y: v => SK.H - SK.B - (v - lo) / (hi - lo) * (SK.H - SK.T - SK.B) };
  }
  function sketchSvg(ax, data, done) {
    const { n, X, Y } = frame(ax);
    let out = `<svg class="graph sketch" viewBox="0 0 ${SK.W} ${SK.H}" role="img" aria-label="Your sketch. The menus below show the same values.">`;
    ax.levels.forEach(l => out += `<line class="grid-line" x1="${SK.L}" x2="${X(n)}" y1="${Y(l.v)}" y2="${Y(l.v)}"/><text x="${SK.L - 8}" y="${Y(l.v) + 4}" text-anchor="end">${l.label}</text>`);
    ax.xTicks.forEach((t, k) => out += `<line class="grid-line" x1="${X(k)}" x2="${X(k)}" y1="${SK.T}" y2="${SK.H - SK.B}"/><text x="${X(k)}" y="${SK.H - SK.B + 16}" text-anchor="middle">${t}</text>`);
    const zero = ax.levels.find(l => l.v === 0);
    out += `<line class="axis" x1="${SK.L}" x2="${SK.L}" y1="${SK.T}" y2="${SK.H - SK.B}"/>`;
    if (zero) out += `<line class="axis" x1="${SK.L}" x2="${X(n)}" y1="${Y(0)}" y2="${Y(0)}"/>`;
    const curve = ([a, b, shape], k) => {
      const va = ax.levels[a].v, vb = ax.levels[b].v;
      return Array.from({ length: 41 }, (_, j) => `${j ? 'L' : 'M'}${X(k + j / 40).toFixed(1)} ${Y(va + (vb - va) * CURVES[shape](j / 40)).toFixed(1)}`).join('');
    };
    const draw = (sections, cls) => sections.forEach((sec, k) => out += `<path class="${cls}" d="${curve(sec, k)}"/>`);
    if (data.mine) draw(data.mine, 'curve mine');
    draw(data.sections, 'curve');
    if (!done) data.sections.forEach((sec, k) => [0, 1].forEach(end => {
      // The two handles sit just inside their section, so both stay reachable at a jump.
      const x = X(k + end) + (end ? -9 : 9), y = Y(ax.levels[sec[end]].v);
      out += `<circle class="handle" cx="${x}" cy="${y}" r="8"/><circle class="grab" data-handle="${k}:${end}" cx="${x}" cy="${y}" r="15"/>`;
    }));
    return out + `<text x="${(SK.L + SK.W) / 2}" y="${SK.H - 6}" text-anchor="middle">${ax.xLabel}</text><text x="6" y="18">${ax.yLabel}</text></svg>`;
  }
  const sketch = {
    init: (part, p) => ({ sections: part.answer(p).map(() => [0, 0, 0]) }),
    render(part, s, p, i) {
      const ax = part.axes(p);
      const menu = (k, what, list, label) => `<select ${attr(i, 'sketch', `${k}:${what}`)} aria-label="${label}" ${lock(s)}>${list.map((t, n) =>
        `<option value="${n}" ${s.data.sections[k][what] === n ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
      const names = ax.levels.map(l => l.label);
      return `<p><small>Drag each point to a height, then pick a shape for each section. You can use the menus instead of dragging.</small></p>
        <div class="sketch-graph">${sketchSvg(ax, s.data, s.done)}</div>
        ${s.data.mine ? '<p><small>Solid line: the correct graph. Dashed line: your sketch.</small></p>' : ''}
        <table class="data"><tr><th>Section</th><th>Starts at</th><th>Ends at</th><th>Shape</th></tr>${s.data.sections.map((_, k) => {
          const where = `${ax.xTicks[k]} to ${ax.xTicks[k + 1]}`;
          return `<tr><td>${where}</td><td>${menu(k, 0, names, `${where} start`)}</td><td>${menu(k, 1, names, `${where} end`)}</td><td>${menu(k, 2, SHAPES, `${where} shape`)}</td></tr>`;
        }).join('')}</table>`;
    },
    grade(part, s, p) {
      const ax = part.axes(p), want = part.answer(p);
      const bad = want.findIndex(([a, b, shape], k) => {
        const [ga, gb, gs] = s.data.sections[k];
        return ga !== a || gb !== b || (a !== b && gs !== shape); // a flat line has no shape
      });
      if (bad < 0) return { ok: true };
      const [a, b] = want[bad], heights = s.data.sections[bad][0] !== a || s.data.sections[bad][1] !== b;
      return { ok: false, why: `Look again at the ${heights ? 'heights' : 'shape'} from ${ax.xTicks[bad]} to ${ax.xTicks[bad + 1]}.` };
    },
    solve: (part, p, current) => ({ sections: part.answer(p).map(sec => [...sec]), mine: current?.sections }),
    act(part, s, p, name, el) {
      const [k, what] = el.dataset.arg.split(':').map(Number);
      s.data.sections[k][what] = Number(el.value);
      el.closest('.part').querySelector('.sketch-graph').innerHTML = sketchSvg(part.axes(p), s.data, s.done);
      return false;
    }
  };

  // Dragging a point just changes the matching menu, so both ways of answering share one path.
  let drag = null;
  function moveTo(event) {
    const svg = drag.part.querySelector('svg.sketch'), box = svg.getBoundingClientRect();
    const y = (event.clientY - box.top) / box.height * SK.H;
    const select = drag.part.querySelector(`select[data-arg="${drag.handle}"]`);
    // Each menu option is a level. Its height is read from the matching axis label.
    const labels = [...svg.querySelectorAll('text[text-anchor="end"]')];
    const nearest = labels.reduce((best, t, n) => Math.abs(t.getAttribute('y') - 4 - y) < Math.abs(labels[best].getAttribute('y') - 4 - y) ? n : best, 0);
    if (Number(select.value) !== nearest) {
      select.value = nearest;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  document.addEventListener('pointerdown', e => {
    const handle = e.target.dataset?.handle;
    if (!handle) return;
    e.preventDefault();
    drag = { part: e.target.closest('.part'), handle };
  });
  document.addEventListener('pointermove', e => { if (drag) moveTo(e); });
  ['pointerup', 'pointercancel'].forEach(type => document.addEventListener(type, () => drag = null));

  /* ---------- drawing field vectors at labeled points ----------
     figure(p): [{ kind: 'current', x, y, out, label } | { kind: 'wire', up } | { kind: 'magnet', northRight }]
     points(p): [{ x, y, label }]   answer(p): [{ d, len }]   d indexes DIRECTIONS, len is 1 (short), 2 (long) or unset */
  const DIRECTIONS = ['Right →', 'Up and right ↗', 'Up ↑', 'Up and left ↖', 'Left ←', 'Down and left ↙', 'Down ↓', 'Down and right ↘', 'Out of page ⊙', 'Into page ⊗', 'Zero'];
  const VX = x => 180 + 60 * x, VY = y => 150 - 60 * y;
  function arrow(pt, v, cls) {
    if (!v || v.d === undefined) return '';
    const x = VX(pt.x), y = VY(pt.y);
    if (v.d >= 8) return `<text class="${cls}-mark" x="${x + 12}" y="${y - 8}">${['⊙', '⊗', '0'][v.d - 8]}</text>`;
    const size = v.len === 2 ? 62 : 34;
    return `<g class="${cls}" transform="translate(${x} ${y}) rotate(${-45 * v.d})"><path class="shaft" d="M0 0H${size - 8}"/><path class="tip" d="M${size} 0l-11 -6v12z"/></g>`;
  }
  function source(f) {
    if (f.kind === 'magnet') return `<rect class="body" x="125" y="134" width="110" height="32"/><text x="145" y="155">${f.northRight ? 'S' : 'N'}</text><text x="205" y="155">${f.northRight ? 'N' : 'S'}</text>`;
    if (f.kind === 'wire') return `<path class="axis" d="M180 20V280"/><path fill="#3b3e45" d="${f.up ? 'M180 45l-8 14h16z' : 'M180 255l-8 -14h16z'}"/><text x="190" y="40">I</text>`;
    const x = VX(f.x), y = VY(f.y);
    return `<circle class="body" cx="${x}" cy="${y}" r="12"/>` + (f.out ? `<circle cx="${x}" cy="${y}" r="3.5"/>` : `<path class="axis" d="M${x - 6} ${y - 6}l12 12m0 -12l-12 12"/>`) +
      (f.label ? `<text x="${x}" y="${y + 28}" text-anchor="middle">wire ${f.label}</text>` : '');
  }
  function vectorSvg(part, p, data, done) {
    const points = part.points(p);
    let out = `<svg class="graph vectors" viewBox="0 0 360 300" role="img" aria-label="Field diagram. The menus below show your vectors.">`;
    out += part.figure(p).map(source).join('');
    points.forEach((pt, k) => {
      if (data.mine) out += arrow(pt, data.mine[k], 'mine');
      out += arrow(pt, data.picked[k], 'vec') + `<circle cx="${VX(pt.x)}" cy="${VY(pt.y)}" r="5"/><text x="${VX(pt.x) - 14}" y="${VY(pt.y) + 18}">${pt.label}</text>`;
      if (!done) out += `<circle class="grab" data-vpoint="${k}" cx="${VX(pt.x)}" cy="${VY(pt.y)}" r="20"/>`;
    });
    return out + '</svg>';
  }
  const vectors = {
    init: () => ({ picked: {} }),
    render(part, s, p, i) {
      const lengths = part.answer(p).some(a => a.len);
      const menu = (k, what, list, label) => `<select ${attr(i, 'vector', `${k}:${what}`)} aria-label="${label}" ${lock(s)}><option value="">Choose…</option>${list.map(([value, t]) =>
        `<option value="${value}" ${s.data.picked[k]?.[what] === value ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
      return `<p><small>Drag from a point to draw an arrow, or use the menus. The menus also offer out of page, into page and zero.</small></p>
        <div class="vector-graph">${vectorSvg(part, p, s.data, s.done)}</div>` + part.points(p).map((pt, k) =>
        `<div class="match"><span>Point ${pt.label}</span><span>${menu(k, 'd', DIRECTIONS.map((t, n) => [n, t]), `Direction at ${pt.label}`)}
          ${lengths ? menu(k, 'len', [[1, 'Short'], [2, 'Long']], `Length at ${pt.label}`) : ''}</span></div>`).join('');
    },
    grade(part, s, p) {
      const want = part.answer(p), got = want.map((_, k) => s.data.picked[k] || {});
      if (want.some((a, k) => got[k].d === undefined || (a.len && got[k].d < 8 && !got[k].len))) return { error: 'Draw a vector at every point, with a length if asked.' };
      const bad = want.findIndex((a, k) => got[k].d !== a.d || (a.len && got[k].len !== a.len));
      if (bad < 0) return { ok: true };
      return { ok: false, why: `Look again at the ${got[bad].d !== want[bad].d ? 'direction' : 'length'} at point ${part.points(p)[bad].label}.` };
    },
    solve: (part, p, current) => ({ picked: Object.fromEntries(part.answer(p).map((a, k) => [k, { ...a }])), mine: current?.picked }),
    act(part, s, p, name, el) {
      const [k, what] = el.dataset.arg.split(':');
      const v = s.data.picked[k] || (s.data.picked[k] = {});
      if (el.value === '') delete v[what]; else v[what] = Number(el.value);
      el.closest('.part').querySelector('.vector-graph').innerHTML = vectorSvg(part, p, s.data, s.done);
      return false;
    }
  };

  let aim = null;
  function choose(block, k, what, value) {
    const select = block.querySelector(`select[data-arg="${k}:${what}"]`);
    if (!select || select.value === String(value)) return;
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
  document.addEventListener('pointerdown', e => {
    const k = e.target.dataset?.vpoint;
    if (k === undefined) return;
    e.preventDefault();
    const box = e.target.getBoundingClientRect();
    aim = { block: e.target.closest('.part'), k, x: box.left + box.width / 2, y: box.top + box.height / 2, scale: box.width / 40 };
  });
  document.addEventListener('pointermove', e => {
    if (!aim) return;
    const dx = (e.clientX - aim.x) / aim.scale, dy = (aim.y - e.clientY) / aim.scale;
    const size = Math.hypot(dx, dy);
    if (size < 14) return;
    choose(aim.block, aim.k, 'd', (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8);
    choose(aim.block, aim.k, 'len', size > 48 ? 2 : 1);
  });
  ['pointerup', 'pointercancel'].forEach(type => document.addEventListener(type, () => aim = null));

  return { vectors, sketch, rank, order, select, match, cer, written, plot, linearize, transformed };
})();
