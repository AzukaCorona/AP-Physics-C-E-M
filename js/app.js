(() => {
  const KEY = 'fieldline_progress_v1';
  const SET_SIZE = 4;
  const $ = id => document.getElementById(id);
  let progress = load();
  let active = null; // { unit, lesson }

  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); retu
rn d && typeof d === 'object' ? d : {}; }
    catch { return {}; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(progress));
} catch { /* storage blocked: keep going */ }
  }

  const record = id => progress[id] || (progress[id] = { attemp
ted: false, proficient: false, set: null });
  const statusOf = id => progress[id]?.proficient ? 'proficient
' : progress[id]?.attempted ? 'attempted' : '';
  const square = id => `<i class="sq ${statusOf(id)}">${statusO
f(id) === 'proficient' ? '✓' : ''}</i>`;
  const bankOf = id => QUESTIONS[id] || [];
  const shuffle = a => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.flo
or(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  function math(el) {
    if (window.renderMathInElement) renderMathInElement(el, { d
elimiters: [{ left: '$', right: '$', display: false }] });
  }

  /* ---------- question generation ---------- */

  function randomParams(q) {
    const p = {};
    for (const [k, s] of Object.entries(q.params)) {
      p[k] = s.choices ? s.choices[Math.floor(Math.random() * s
.choices.length)]
        : Number((Math.random() * (s.max - s.min) + s.min).toFi
xed(s.decimals));
    }
    return p;
  }
  const graphsReadable = (q, p) => q.parts.every(part => {
    if (part.type !== 'graph_mcq') return true;
    const ax = part.axes(p);
    return Graphs.distinct(part.options(p).map(o => o.fn), ax.x
Range, ax.yRange);
  });

  function newQuestion(q) {
    let params = randomParams(q);
    for (let i = 0; i < 20 && !graphsReadable(q, params); i++)
params = randomParams(q);
    return {
      id: q.id, params, clean: true,
      parts: q.parts.map(part => ({
        done: false, revealed: false, hints: 0, tries: 0, input
: '', message: '',
        order: part.options ? shuffle(part.options(params).map(
(_, i) => i)) : null
      }))
    };
  }

  // A set is SET_SIZE questions; templates don't repeat until
the whole bank has appeared.
  function newSet(lessonId) {
    const bank = bankOf(lessonId);
    let ids = [];
    while (ids.length < SET_SIZE) {
      let next = shuffle(bank.map(q => q.id));
      if (bank.length > 1 && next[0] === ids[ids.length - 1]) n
ext.push(next.shift());
      ids = ids.concat(next);
    }
    return { ids: ids.slice(0, SET_SIZE), index: 0, results: []
, current: null };
  }

  function currentSet() {
    const rec = record(active.lesson.id);
    const bank = bankOf(active.lesson.id);
    if (!rec.set || !rec.set.ids.every(id => bank.some(q => q.i
d === id))) rec.set = newSet(active.lesson.id);
    const set = rec.set;
    if (set.index < SET_SIZE) {
      const q = bank.find(x => x.id === set.ids[set.index]);
      if (!set.current || set.current.id !== q.id || set.curren
t.parts.length !== q.parts.length) set.current = newQuestion(q)
;
    }
    return set;
  }

  /* ---------- views ---------- */

  function renderDashboard() {
    const all = COURSE.flatMap(u => u.lessons);
    $('overall').textContent = Math.round(100 * all.filter(l =>
 progress[l.id]?.proficient).length / all.length) + '%';
    $('units').innerHTML = COURSE.map(u => `
      <section class="card">
        <small>${u.label}</small><h3>${u.title}</h3>
        <div class="grid">${u.lessons.map(l => `
          <button class="lesson" data-lesson="${l.id}" ${bankOf
(l.id).length ? '' : 'disabled'}>
            <span>${l.name}${bankOf(l.id).length ? '' : '<small
>Coming soon</small>'}</span>${square(l.id)}
          </button>`).join('')}
        </div>
      </section>`).join('');
  }

  function renderSidebar() {
    $('side-title').textContent = `${active.unit.label}: ${acti
ve.unit.title}`;
    $('side-list').innerHTML = active.unit.lessons.map(l => `
      <button class="side-item ${l.id === active.lesson.id ? 'a
ctive' : ''}" data-lesson="${l.id}" ${bankOf(l.id).length ? ''
: 'disabled'}>
        ${square(l.id)}<span>${l.name}</span>
      </button>`).join('');
  }

  function showHome() {
    active = null;
    $('lesson-view').hidden = true;
    $('home-view').hidden = false;
    renderDashboard();
  }

  function openLesson(id) {
    const unit = COURSE.find(u => u.lessons.some(l => l.id ===
id));
    active = { unit, lesson: unit.lessons.find(l => l.id === id
) };
    $('home-view').hidden = true;
    $('lesson-view').hidden = false;
    $('crumb').textContent = `${unit.label} › ${active.lesson.n
ame}`;
    renderQuestion();
    $('work').scrollTop = 0;
  }

  function renderQuestion() {
    const set = currentSet();
    const next = $('next-btn');
    renderSidebar();
    save();

    if (set.index >= SET_SIZE) {
      const clean = set.results.filter(Boolean).length;
      $('question').innerHTML = `<h2>Set complete</h2>
        <p>You solved <b>${clean} of ${SET_SIZE}</b> on the fir
st try without hints.</p>
        <p>${clean === SET_SIZE ? 'You are proficient in this l
esson.' : `Get all ${SET_SIZE} to reach proficiency.`}</p>`;
      $('counter').textContent = '';
      next.hidden = false;
      next.textContent = 'Practice a new set';
      return;
    }

    const state = set.current;
    const q = bankOf(active.lesson.id).find(x => x.id === state
.id);
    const p = state.params;
    let html = `<h2>${q.title}</h2><p>${q.stem(p)}</p>`;
    if (q.graph) html += Graphs.svg(q.graph(p), 'Graph for this
 question');

    // Parts unlock one at a time.
    for (let i = 0; i < q.parts.length; i++) {
      html += renderPart(q.parts[i], state.parts[i], p, i, q.pa
rts.length);
      if (!state.parts[i].done) break;
    }
    $('question').innerHTML = html;
    math($('question'));
    document.querySelectorAll('input[data-symbolic]').forEach(p
review);

    const finished = state.parts.every(s => s.done);
    $('counter').textContent = `Question ${set.index + 1} of ${
SET_SIZE}`;
    next.hidden = !finished;
    next.textContent = set.index === SET_SIZE - 1 ? 'See result
s' : 'Next question';
  }

  function renderPart(part, s, p, i, total) {
    let html = `<div class="part">${total > 1 ? `<small>Part ${
i + 1} of ${total}</small>` : ''}<p>${part.prompt(p)}</p>`;
    const off = s.done ? 'disabled' : '';

    if (part.type === 'numeric' || part.type === 'symbolic') {
      html += `<div class="row">
        <input type="text" id="in-${i}" data-part="${i}" ${part
.type === 'symbolic' ? 'data-symbolic' : ''} value="${escape(s.
input)}" ${off}
          aria-label="Your answer" autocomplete="off" placehold
er="${part.type === 'numeric' ? 'e.g. 3.5e-3 or 3.5*10^-3' : 'T
ype an expression'}">
        <span>${part.unit || ''}</span></div>`;
      if (part.type === 'symbolic') html += `<div class="previe
w"></div>`;
    } else {
      const options = part.options(p);
      const axes = part.type === 'graph_mcq' ? part.axes(p) : n
ull;
      html += `<div class="${axes ? 'graph-choices' : ''}">` +
s.order.map((n, pos) => {
        const o = options[n];
        const body = axes ? Graphs.svg({ ...axes, fn: o.fn }, `
Choice ${pos + 1}`) : `<span>${o.text}</span>`;
        return `<label class="choice ${s.done && o.correct ? 'r
ight' : ''}">
          <input type="radio" name="part-${i}" value="${n}" ${S
tring(n) === s.input ? 'checked' : ''} ${off}>${body}</label>`;
      }).join('') + '</div>';
    }

    const hints = part.hints ? part.hints(p) : [];
    hints.slice(0, s.hints).forEach((h, n) => html += `<div cla
ss="note hint"><b>Hint ${n + 1}:</b> ${h}</div>`);

    if (s.done) {
      html += `<div class="note ${s.revealed ? 'hint' : 'good'}
"><b>${s.revealed ? 'Answer' : 'Correct!'}</b><br>${part.explai
n(p)}</div>`;
    } else {
      if (s.message) html += `<div class="note bad" role="alert
">${s.message}</div>`;
      html += `<div class="row"><button class="primary" data-ch
eck="${i}">Check</button>
        ${s.hints < hints.length ? `<button class="text-btn" da
ta-hint="${i}">Get a hint (${hints.length - s.hints} left)</but
ton>` : ''}
        ${s.tries ? `<button class="text-btn" data-reveal="${i}
">Show answer and continue</button>` : ''}</div>`;
    }
    return html + '</div>';
  }

  const escape = s => s.replace(/&/g, '&amp;').replace(/"/g, '&
quot;').replace(/</g, '&lt;');

  const currentPart = () => {
    const set = currentSet();
    return bankOf(active.lesson.id).find(x => x.id === set.curr
ent.id);
  };

  function preview(input) {
    const box = input.closest('.part').querySelector('.preview'
);
    const part = currentPart().parts[input.dataset.part];
    if (!input.value.trim()) { box.textContent = ''; return; }
    try {
      const tex = MathParser.toTex(MathParser.parse(input.value
, part.vars));
      if (window.katex) katex.render(tex, box, { throwOnError:
false });
      else box.textContent = input.value;
    } catch (e) { box.textContent = e.message; }
  }

  /* ---------- grading ---------- */

  // Returns { error } for unreadable input (not counted as a t
ry), else { ok, why }.
  function grade(part, s, p) {
    if (part.type === 'numeric') {
      const got = MathParser.number(s.input);
      if (!Number.isFinite(got)) return { error: 'Enter a numbe
r only, without units, such as 0.25 or 2.5e-1.' };
      const want = part.answer(p);
      return { ok: Math.abs(got - want) <= (want === 0 ? 1e-9 :
 0.02 * Math.abs(want)), why: 'Not quite. Check your arithmetic
, units and powers of ten.' };
    }
    if (part.type === 'symbolic') {
      let tree;
      try { tree = MathParser.parse(s.input, part.vars); }
      catch (e) { return { error: `${e.message}. You can use: $
{part.vars.join(', ')}.` }; }
      return { ok: MathParser.equivalent(tree, v => part.answer
(v, p), part.vars), why: 'Not quite. Check each factor and expo
nent.' };
    }
    if (s.input === '') return { error: 'Choose an answer first
.' };
    const o = part.options(p)[Number(s.input)];
    return { ok: !!o.correct, why: `Not quite. ${o.why || ''}`
};
  }

  function act(kind, i) {
    const set = currentSet();
    const state = set.current;
    const q = currentPart();
    const part = q.parts[i], s = state.parts[i];
    if (s.done) return;

    if (kind === 'hint') {
      s.hints++;
      state.clean = false;
    } else if (kind === 'reveal') {
      s.done = s.revealed = true;
      state.clean = false;
      s.message = '';
      if (part.options) s.input = '';
    } else {
      const result = grade(part, s, state.params);
      if (result.error) s.message = result.error;
      else {
        s.tries++;
        record(active.lesson.id).attempted = true;
        if (result.ok) { s.done = true; s.message = ''; }
        else { state.clean = false; s.message = result.why; }
      }
    }

    // Score the question as soon as its last part is finished.
    if (state.parts.every(x => x.done) && set.results[set.index
] === undefined) {
      set.results[set.index] = state.clean;
      if (set.results.length === SET_SIZE && set.results.every(
Boolean)) record(active.lesson.id).proficient = true;
    }
    renderQuestion();
  }

  function nextQuestion() {
    const rec = record(active.lesson.id);
    if (rec.set.index >= SET_SIZE) rec.set = newSet(active.less
on.id);
    else { rec.set.index++; rec.set.current = null; }
    renderQuestion();
    $('work').scrollTop = 0;
  }

  /* ---------- events ---------- */

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.lesson) openLesson(b.dataset.lesson);
    else if (b.dataset.check) act('check', Number(b.dataset.che
ck));
    else if (b.dataset.hint) act('hint', Number(b.dataset.hint)
);
    else if (b.dataset.reveal) act('reveal', Number(b.dataset.r
eveal));
  });

  // Remember typed and selected answers, so nothing is lost on
 re-render or reload.
  $('question').addEventListener('input', e => {
    const t = e.target;
    const i = Number(t.type === 'radio' ? t.name.split('-')[1]
: t.dataset.part);
    currentSet().current.parts[i].input = t.value;
    save();
    if (t.hasAttribute('data-symbolic')) preview(t);
  });
  $('question').addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') retu
rn;
    e.preventDefault();
    act('check', Number(e.target.type === 'radio' ? e.target.na
me.split('-')[1] : e.target.dataset.part));
  });

  $('next-btn').addEventListener('click', nextQuestion);
  $('brand').addEventListener('click', showHome);
  $('dash-btn').addEventListener('click', showHome);
  $('restart-btn').addEventListener('click', () => {
    record(active.lesson.id).set = null;
    renderQuestion();
  });
  $('reset-btn').addEventListener('click', () => {
    if (confirm('Erase all progress?')) { progress = {}; save()
; renderDashboard(); }
  });

  showHome();
})();
