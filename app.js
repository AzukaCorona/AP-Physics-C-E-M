(() => {
  const KEY = 'fieldline_progress_v1';
  const SET_SIZE = 4;
  const $ = id => document.getElementById(id);
  let progress = load();
  let active = null; // { unit, lesson } or { review: true }

  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); return d && typeof d === 'object' ? d : {}; }
    catch { return {}; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* storage blocked: keep going */ }
  }

  const record = id => progress[id] || (progress[id] = { attempted: false, proficient: false, set: null });
  const statusOf = id => progress[id]?.proficient ? 'proficient' : progress[id]?.attempted ? 'attempted' : '';
  const square = id => `<i class="sq ${statusOf(id)}">${statusOf(id) === 'proficient' ? '✓' : ''}</i>`;
  const bankOf = id => QUESTIONS[id] || [];
  const shuffle = a => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  function math(el) {
    if (window.renderMathInElement) renderMathInElement(el, { delimiters: [{ left: '$', right: '$', display: false }] });
  }

  /* ---------- missed questions ---------- */

  // Entries are "lessonId/questionId". Set entries use the same form during review.
  const missed = () => progress.missed || (progress.missed = []);
  const find = key => {
    const [lessonId, qid] = key.split('/');
    return bankOf(lessonId).find(q => q.id === qid);
  };
  const keyOf = (set) => active.review ? set.ids[set.index] : `${active.lesson.id}/${set.ids[set.index]}`;
  const liveMissed = () => missed().filter(find);
  function markMissed(key, isMissed) {
    progress.missed = missed().filter(k => k !== key);
    if (isMissed) progress.missed.push(key);
  }

  /* ---------- question generation ---------- */

  function randomParams(q) {
    const p = {};
    for (const [k, s] of Object.entries(q.params)) {
      p[k] = s.choices ? s.choices[Math.floor(Math.random() * s.choices.length)]
        : Number((Math.random() * (s.max - s.min) + s.min).toFixed(s.decimals));
    }
    return p;
  }
  const graphsReadable = (q, p) => q.parts.every(part => {
    if (part.type !== 'graph_mcq') return true;
    const ax = part.axes(p);
    return Graphs.distinct(part.options(p).map(o => o.fn), ax.xRange, ax.yRange);
  });

  function newQuestion(q) {
    let params = randomParams(q);
    for (let i = 0; i < 20 && !graphsReadable(q, params); i++) params = randomParams(q);
    return {
      id: q.id, params, clean: true,
      parts: q.parts.map(part => ({
        done: false, revealed: false, hints: 0, tries: 0, input: '', message: '',
        order: part.options ? shuffle(part.options(params).map((_, i) => i)) : null
      }))
    };
  }

  // A set is SET_SIZE questions; templates don't repeat until the whole bank has appeared.
  function newSet(lessonId) {
    const bank = bankOf(lessonId);
    let ids = [];
    while (ids.length < SET_SIZE) {
      let next = shuffle(bank.map(q => q.id));
      if (bank.length > 1 && next[0] === ids[ids.length - 1]) next.push(next.shift());
      ids = ids.concat(next);
    }
    return { ids: ids.slice(0, SET_SIZE), index: 0, results: [], current: null };
  }

  function currentSet() {
    let set;
    if (active.review) {
      if (!progress.review || !progress.review.ids.every(find)) progress.review = { ids: shuffle(liveMissed()), index: 0, results: [], current: null };
      set = progress.review;
    } else {
      const rec = record(active.lesson.id);
      const bank = bankOf(active.lesson.id);
      if (!rec.set || !rec.set.ids.every(id => bank.some(q => q.id === id))) rec.set = newSet(active.lesson.id);
      set = rec.set;
    }
    if (set.index < set.ids.length) {
      const q = find(keyOf(set));
      if (!set.current || set.current.id !== q.id || set.current.parts.length !== q.parts.length) set.current = newQuestion(q);
    }
    return set;
  }

  function discardSet() {
    if (active.review) progress.review = null;
    else record(active.lesson.id).set = null;
  }

  /* ---------- views ---------- */

  function renderDashboard() {
    const all = COURSE.flatMap(u => u.lessons);
    $('overall').textContent = Math.round(100 * all.filter(l => progress[l.id]?.proficient).length / all.length) + '%';
    const n = liveMissed().length;
    $('review-text').textContent = n ? `${n} question type${n > 1 ? 's' : ''} to retry, with new numbers.` : 'Nothing to review right now.';
    $('review-btn').hidden = !n;
    $('units').innerHTML = COURSE.map(u => `
      <section class="card">
        <small>${u.label}</small><h3>${u.title}</h3>
        <div class="grid">${u.lessons.map(l => `
          <button class="lesson" data-lesson="${l.id}" ${bankOf(l.id).length ? '' : 'disabled'}>
            <span>${l.name}${bankOf(l.id).length ? '' : '<small>Coming soon</small>'}</span>${square(l.id)}
          </button>`).join('')}
        </div>
      </section>`).join('');
  }

  function renderSidebar() {
    $('menu-btn').classList.toggle('unused', !!active.review);
    $('sidebar').classList.toggle('unused', !!active.review);
    if (active.review) return;
    $('side-title').textContent = `${active.unit.label}: ${active.unit.title}`;
    $('side-list').innerHTML = active.unit.lessons.map(l => `
      <button class="side-item ${l.id === active.lesson.id ? 'active' : ''}" data-lesson="${l.id}" ${bankOf(l.id).length ? '' : 'disabled'}>
        ${square(l.id)}<span>${l.name}</span>
      </button>`).join('');
  }

  function setMenu(open) {
    $('sidebar').classList.toggle('open', open);
    $('menu-btn').setAttribute('aria-expanded', open);
  }

  function setSheet(open) {
    $('sheet').hidden = !open;
    document.body.classList.toggle('sheet-open', open);
    $('sheet-btn').setAttribute('aria-expanded', open);
    if (open) math($('sheet'));
  }

  function showLessonView(crumb) {
    setMenu(false);
    $('home-view').hidden = true;
    $('lesson-view').hidden = false;
    $('crumb').textContent = crumb;
    renderQuestion();
    $('work').scrollTop = 0;
  }

  function openReview() {
    active = { review: true };
    progress.review = null;
    showLessonView('Review missed questions');
  }

  function showHome() {
    active = null;
    $('lesson-view').hidden = true;
    $('home-view').hidden = false;
    renderDashboard();
  }

  function openLesson(id) {
    const unit = COURSE.find(u => u.lessons.some(l => l.id === id));
    active = { unit, lesson: unit.lessons.find(l => l.id === id) };
    showLessonView(`${unit.label} › ${active.lesson.name}`);
  }

  function renderQuestion() {
    const set = currentSet();
    const next = $('next-btn');
    renderSidebar();
    save();

    const total = set.ids.length;
    if (set.index >= total) {
      const clean = set.results.filter(Boolean).length;
      const left = liveMissed().length;
      $('question').innerHTML = `<h2>${active.review ? 'Review' : 'Set'} complete</h2>
        <p>You solved <b>${clean} of ${total}</b> on the first try without hints.</p>
        <p>${active.review ? (left ? `${left} still on your review list.` : 'Your review list is clear.')
          : (clean === total ? 'You are proficient in this lesson.' : `Get all ${total} to reach proficiency.`)}</p>`;
      $('counter').textContent = '';
      next.hidden = false;
      next.textContent = !active.review ? 'Practice a new set' : left ? 'Review again' : 'Back to dashboard';
      return;
    }

    const state = set.current;
    const q = find(keyOf(set));
    const p = state.params;
    let html = `<h2>${q.title}</h2><p>${q.stem(p)}</p>`;
    if (q.graph) html += Graphs.svg(q.graph(p), 'Graph for this question');

    // Parts unlock one at a time.
    for (let i = 0; i < q.parts.length; i++) {
      html += renderPart(q.parts[i], state.parts[i], p, i, q.parts.length);
      if (!state.parts[i].done) break;
    }
    $('question').innerHTML = html;
    math($('question'));
    document.querySelectorAll('input[data-symbolic]').forEach(preview);

    const finished = state.parts.every(s => s.done);
    $('counter').textContent = `Question ${set.index + 1} of ${total}`;
    next.hidden = !finished;
    next.textContent = set.index === total - 1 ? 'See results' : 'Next question';
  }

  function renderPart(part, s, p, i, total) {
    let html = `<div class="part">${total > 1 ? `<small>Part ${i + 1} of ${total}</small>` : ''}<p>${part.prompt(p)}</p>`;
    const off = s.done ? 'disabled' : '';

    if (part.type === 'numeric' || part.type === 'symbolic') {
      html += `<div class="row">
        <input type="text" id="in-${i}" data-part="${i}" ${part.type === 'symbolic' ? 'data-symbolic' : ''} value="${escape(s.input)}" ${off}
          aria-label="Your answer" autocomplete="off" placeholder="${part.type === 'numeric' ? 'e.g. 3.5e-3 or 3.5*10^-3' : 'Type an expression'}">
        <span>${part.unit || ''}</span></div>`;
      if (part.type === 'symbolic') html += `<div class="preview"></div>`;
    } else {
      const options = part.options(p);
      const axes = part.type === 'graph_mcq' ? part.axes(p) : null;
      html += `<div class="${axes ? 'graph-choices' : ''}">` + s.order.map((n, pos) => {
        const o = options[n];
        const body = axes ? Graphs.svg({ ...axes, fn: o.fn }, `Choice ${pos + 1}`) : `<span>${o.text}</span>`;
        return `<label class="choice ${s.done && o.correct ? 'right' : ''}">
          <input type="radio" name="part-${i}" value="${n}" ${String(n) === s.input ? 'checked' : ''} ${off}>${body}</label>`;
      }).join('') + '</div>';
    }

    const hints = part.hints ? part.hints(p) : [];
    hints.slice(0, s.hints).forEach((h, n) => html += `<div class="note hint"><b>Hint ${n + 1}:</b> ${h}</div>`);

    if (s.done) {
      html += `<div class="note ${s.revealed ? 'hint' : 'good'}"><b>${s.revealed ? 'Answer' : 'Correct!'}</b><br>${part.explain(p)}</div>`;
    } else {
      if (s.message) html += `<div class="note bad" role="alert">${s.message}</div>`;
      html += `<div class="row"><button class="primary" data-check="${i}">Check</button>
        ${s.hints < hints.length ? `<button class="text-btn" data-hint="${i}">Get a hint (${hints.length - s.hints} left)</button>` : ''}
        ${s.tries ? `<button class="text-btn" data-reveal="${i}">Show answer and continue</button>` : ''}</div>`;
    }
    return html + '</div>';
  }

  const escape = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  const currentPart = () => {
    return find(keyOf(currentSet()));
  };

  function preview(input) {
    const box = input.closest('.part').querySelector('.preview');
    const part = currentPart().parts[input.dataset.part];
    if (!input.value.trim()) { box.textContent = ''; return; }
    try {
      const tex = MathParser.toTex(MathParser.parse(input.value, part.vars));
      if (window.katex) katex.render(tex, box, { throwOnError: false });
      else box.textContent = input.value;
    } catch (e) { box.textContent = e.message; }
  }

  /* ---------- grading ---------- */

  // Returns { error } for unreadable input (not counted as a try), else { ok, why }.
  function grade(part, s, p) {
    if (part.type === 'numeric') {
      const got = MathParser.number(s.input);
      if (!Number.isFinite(got)) return { error: 'Enter a number only, without units, such as 0.25 or 2.5e-1.' };
      const want = part.answer(p);
      return { ok: Math.abs(got - want) <= (want === 0 ? 1e-9 : 0.02 * Math.abs(want)), why: 'Not quite. Check your arithmetic, units and powers of ten.' };
    }
    if (part.type === 'symbolic') {
      let tree;
      try { tree = MathParser.parse(s.input, part.vars); }
      catch (e) { return { error: `${e.message}. You can use: ${part.vars.join(', ')}.` }; }
      return { ok: MathParser.equivalent(tree, v => part.answer(v, p), part.vars), why: 'Not quite. Check each factor and exponent.' };
    }
    if (s.input === '') return { error: 'Choose an answer first.' };
    const o = part.options(p)[Number(s.input)];
    return { ok: !!o.correct, why: `Not quite. ${o.why || ''}` };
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
        if (!active.review) record(active.lesson.id).attempted = true;
        if (result.ok) { s.done = true; s.message = ''; }
        else { state.clean = false; s.message = result.why; }
      }
    }

    // A slip adds the question to the review list right away, even if it is abandoned.
    const key = keyOf(set);
    if (!state.clean) markMissed(key, true);

    // Score the question as soon as its last part is finished.
    if (state.parts.every(x => x.done) && set.results[set.index] === undefined) {
      set.results[set.index] = state.clean;
      if (state.clean) markMissed(key, false);
      if (!active.review && set.results.length === SET_SIZE && set.results.every(Boolean)) record(active.lesson.id).proficient = true;
    }
    renderQuestion();
  }

  function nextQuestion() {
    const set = currentSet();
    if (set.index >= set.ids.length) {
      if (active.review && !liveMissed().length) return showHome();
      discardSet();
    } else {
      set.index++;
      set.current = null;
    }
    renderQuestion();
    $('work').scrollTop = 0;
  }

  /* ---------- events ---------- */

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.lesson) openLesson(b.dataset.lesson);
    else if (b.dataset.check) act('check', Number(b.dataset.check));
    else if (b.dataset.hint) act('hint', Number(b.dataset.hint));
    else if (b.dataset.reveal) act('reveal', Number(b.dataset.reveal));
  });

  // Remember typed and selected answers, so nothing is lost on re-render or reload.
  $('question').addEventListener('input', e => {
    const t = e.target;
    const i = Number(t.type === 'radio' ? t.name.split('-')[1] : t.dataset.part);
    currentSet().current.parts[i].input = t.value;
    save();
    if (t.hasAttribute('data-symbolic')) preview(t);
  });
  $('question').addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    e.preventDefault();
    act('check', Number(e.target.type === 'radio' ? e.target.name.split('-')[1] : e.target.dataset.part));
  });

  $('review-btn').addEventListener('click', openReview);
  $('menu-btn').addEventListener('click', () => setMenu(true));
  $('close-menu').addEventListener('click', () => setMenu(false));
  $('sheet-btn').addEventListener('click', () => setSheet($('sheet').hidden));
  $('sheet-close').addEventListener('click', () => setSheet(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setSheet(false); setMenu(false); } });
  $('next-btn').addEventListener('click', nextQuestion);
  $('brand').addEventListener('click', showHome);
  $('dash-btn').addEventListener('click', showHome);
  $('restart-btn').addEventListener('click', () => {
    discardSet();
    renderQuestion();
  });
  $('reset-btn').addEventListener('click', () => {
    if (confirm('Erase all progress?')) { progress = {}; save(); renderDashboard(); }
  });

  showHome();
})();
