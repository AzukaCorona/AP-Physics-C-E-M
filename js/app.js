(() => {
  const KEY = 'fieldline_progress_v1';
  const SET_SIZE = 4;
  const $ = id => document.getElementById(id);
  let progress = load();
  let active = null; // { unit, lesson }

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
        order: part.options ? shuffle(part.options(params).map((_, i) => i)) : null,
        data: Formats[part.type] ? Formats[part.type].init(part, params) : null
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

  const find = qid => bankOf(active.lesson.id).find(q => q.id === qid);

  // After the last regular question, any miss adds one bonus of the same type as the first miss.
  function addBonus(set) {
    if (set.ids.length !== SET_SIZE || set.results.filter(r => r !== undefined).length < SET_SIZE) return;
    const first = set.results.indexOf(false);
    if (first >= 0) set.ids.push(set.ids[first]);
  }
  const misses = set => set.results.slice(0, SET_SIZE).filter(r => r === false).length;
  const earned = set => misses(set) === 0 || (misses(set) === 1 && set.results[SET_SIZE] === true);

  // A new question whose numbers differ from the ones already seen, where the question allows it.
  function freshQuestion(q, seen) {
    let next = newQuestion(q);
    for (let i = 0; i < 30 && seen.includes(JSON.stringify(next.params)); i++) next = newQuestion(q);
    return next;
  }

  function currentSet() {
    const rec = record(active.lesson.id);
    const bank = bankOf(active.lesson.id);
    if (!rec.set || !rec.set.ids.every(id => bank.some(q => q.id === id))) rec.set = newSet(active.lesson.id);
    const set = rec.set;
    if (set.index < set.ids.length) {
      const q = find(set.ids[set.index]);
      if (!set.current || set.current.id !== q.id || set.current.parts.length !== q.parts.length) {
        const seen = set.seen || (set.seen = []);
        set.current = freshQuestion(q, seen);
        seen.push(JSON.stringify(set.current.params));
      }
    }
    return set;
  }

  function discardSet() {
    record(active.lesson.id).set = null;
  }

  /* ---------- views ---------- */

  function renderDashboard() {
    const all = COURSE.flatMap(u => u.lessons);
    $('overall').textContent = Math.round(100 * all.filter(l => progress[l.id]?.proficient).length / all.length) + '%';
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
    $('side-title').textContent = `${active.unit.label}: ${active.unit.title}`;
    $('side-list').innerHTML = active.unit.lessons.map(l => `
      <button class="side-item ${l.id === active.lesson.id ? 'active' : ''}" data-lesson="${l.id}" ${bankOf(l.id).length ? '' : 'disabled'}>
        ${square(l.id)}<span>${l.name}</span>
      </button>`).join('');
  }

  /* ---------- commonly missed topics ---------- */

  // Adds up the per-lesson, per-skill tallies by whatever `group` returns.
  function tally(group) {
    const totals = {};
    for (const [key, v] of Object.entries(progress.stats || {})) {
      const [lesson, skill] = key.split('|');
      const id = group(lesson, skill);
      const t = totals[id] || (totals[id] = { id, done: 0, missed: 0, lessons: {} });
      t.done += v.done;
      t.missed += v.done - v.firstTry;
      t.lessons[lesson] = (t.lessons[lesson] || 0) + v.done - v.firstTry;
    }
    // Highest miss rate first. Ties go to the one missed more often.
    return Object.values(totals).filter(t => t.missed > 0)
      .sort((x, y) => y.missed / y.done - x.missed / x.done || y.missed - x.missed);
  }

  // With very few tries a percentage says little, so those are listed separately.
  const ENOUGH = 3;
  const lessonName = id => COURSE.flatMap(u => u.lessons).find(l => l.id === id)?.name;

  function missRow(title, t, lesson) {
    const pct = Math.round(100 * t.missed / t.done);
    return `<li>
      <div class="miss-text"><b>${title}</b><small>Missed ${t.missed} of ${t.done} on the first try (${pct}%)</small>
        <span class="meter" aria-hidden="true"><span style="width:${pct}%"></span></span></div>
      <button class="outline" data-lesson="${lesson}">Practice</button></li>`;
  }

  function renderMissed() {
    const topics = tally(lesson => lesson).filter(t => lessonName(t.id));
    const skills = tally((lesson, skill) => skill).filter(t => SKILLS[t.id]);
    const solid = topics.filter(t => t.done >= ENOUGH).slice(0, 8);
    const early = topics.filter(t => t.done < ENOUGH).slice(0, 5);
    const worst = t => Object.entries(t.lessons).sort((x, y) => y[1] - x[1])[0][0];
    const list = rows => `<ul class="miss-list">${rows.join('')}</ul>`;

    let html = '<h2>Commonly missed topics</h2><p>Based on your own answers. A part counts as missed if it took more than one try, a hint or showing the answer.</p>';
    if (!topics.length) {
      html += '<section class="card"><p>Nothing missed yet. Topics appear here as you practice.</p></section>';
    } else {
      if (solid.length) html += `<section class="card"><h3>Topics to work on</h3>${list(solid.map(t => missRow(lessonName(t.id), t, t.id)))}</section>`;
      if (early.length) html += `<section class="card"><h3>Too early to tell</h3><p><small>Fewer than ${ENOUGH} parts answered.</small></p>${list(early.map(t => missRow(lessonName(t.id), t, t.id)))}</section>`;
      html += `<section class="card"><h3>Skills to work on</h3><p><small>Practice opens the lesson where you have missed that skill most.</small></p>
        ${list(skills.map(t => missRow(`${t.id} ${SKILLS[t.id]}`, t, worst(t))))}</section>`;
    }
    $('missed').innerHTML = html;
  }

  function showMissed() {
    active = null;
    setMenu(false);
    $('home-view').hidden = true;
    $('lesson-view').hidden = true;
    $('missed-view').hidden = false;
    renderMissed();
  }

  function setMenu(open) {
    $('sidebar').classList.toggle('open', open);
    $('menu-btn').setAttribute('aria-expanded', open);
  }

  function setSheet(open) {
    if (open && !$('sheet-frame').getAttribute('src')) $('sheet-frame').src = 'reference-sheet.pdf';
    $('sheet').hidden = !open;
    document.body.classList.toggle('sheet-open', open);
    $('sheet-btn').setAttribute('aria-expanded', open);
    setMenu(false);
  }

  function showLessonView(crumb) {
    setMenu(false);
    $('home-view').hidden = true;
    $('missed-view').hidden = true;
    $('lesson-view').hidden = false;
    $('crumb').textContent = crumb;
    renderQuestion();
    $('work').scrollTop = 0;
  }

  function showHome() {
    active = null;
    $('lesson-view').hidden = true;
    $('missed-view').hidden = true;
    $('home-view').hidden = false;
    renderDashboard();
  }

  function openLesson(id) {
    notesOpen = !progress[id]?.attempted; // open by default on a new lesson
    const unit = COURSE.find(u => u.lessons.some(l => l.id === id));
    active = { unit, lesson: unit.lessons.find(l => l.id === id) };
    showLessonView(`${unit.label} › ${active.lesson.name}`);
  }

  let notesOpen = false;
  function notesFor(id) {
    const n = NOTES[id];
    if (!n) return '';
    return `<details class="card notes" ${notesOpen ? 'open' : ''}><summary>Lesson notes</summary>
      <p>${n.idea}</p>${n.equations.map(e => `<p>${e}</p>`).join('')}<p><b>Example.</b> ${n.example}</p></details>`;
  }

  function renderQuestion() {
    const set = currentSet();
    const next = $('next-btn');
    renderSidebar();
    save();

    const total = set.ids.length;
    if (set.index >= total) {
      const right = SET_SIZE - misses(set);
      const bonus = total > SET_SIZE ? `<p>Bonus question: <b>${set.results[SET_SIZE] ? 'solved' : 'missed'}</b>.</p>` : '';
      $('question').innerHTML = `<h2>Set complete</h2>
        <p>You solved <b>${right} of ${SET_SIZE}</b> on the first try without hints.</p>${bonus}
        <p>${earned(set) ? 'You are proficient in this lesson.' : 'Start a new set to try for proficiency.'}</p>`;
      $('counter').textContent = '';
      next.hidden = false;
      next.textContent = 'Practice a new set';
      return;
    }

    const state = set.current;
    const q = find(state.id);
    const p = state.params;
    const isBonus = set.index >= SET_SIZE;
    let html = isBonus ? `<div class="note hint">${misses(set) === 1
      ? '<b>Bonus question.</b> Solve it on the first try without hints to still earn proficiency.'
      : '<b>Bonus question.</b> This one is extra practice. Proficiency needs a new set.'}</div>` : '';
    html += `<h2>${q.title}</h2><p>${q.stem(p)}</p>`;
    if (q.graph) html += Graphs.svg(q.graph(p), 'Graph for this question');

    // Parts unlock one at a time.
    for (let i = 0; i < q.parts.length; i++) {
      html += renderPart(q.parts[i], state.parts[i], p, i, q.parts.length, q.stem(p));
      if (!state.parts[i].done) break;
    }
    $('question').innerHTML = notesFor(active.lesson.id) + html;
    math($('question'));
    document.querySelectorAll('input[data-symbolic]').forEach(preview);

    const finished = state.parts.every(s => s.done);
    $('counter').textContent = isBonus ? 'Bonus question' : `Question ${set.index + 1} of ${SET_SIZE}`;
    next.hidden = !finished;
    next.textContent = set.index === total - 1 ? 'See results' : set.index === SET_SIZE - 1 ? 'Bonus question' : 'Next question';
  }

  function renderPart(part, s, p, i, total, stem) {
    let html = `<div class="part"><small class="skill">${total > 1 ? `Part ${i + 1} of ${total} · ` : ''}Skill ${part.skill}: ${SKILLS[part.skill]}</small><p>${part.prompt(p)}</p>`;
    const off = s.done ? 'disabled' : '';

    if (Formats[part.type]) {
      html += Formats[part.type].render(part, s, p, i, stem);
    } else if (part.type === 'numeric' || part.type === 'symbolic') {
      html += `<div class="row">
        <input type="text" id="in-${i}" data-part="${i}" ${part.type === 'symbolic' ? 'data-symbolic' : ''} value="${escape(s.input)}" ${off}
          aria-label="Your answer" autocomplete="off" placeholder="${part.type === 'numeric' ? 'e.g. 3.5e-3 or 3.5*10^-3' : 'Type an expression'}">
        <span>${part.unit || ''}</span></div>`;
      if (part.type === 'symbolic') html += `<div class="preview"></div>`;
    } else {
      const options = part.options(p);
      const axes = part.type === 'graph_mcq' ? part.axes(p) : null;
      html += `<div class="${axes || part.grid ? 'graph-choices' : ''}">` + s.order.map((n, pos) => {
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
    return find(currentSet().current.id);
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
    if (Formats[part.type]) return Formats[part.type].grade(part, s, p);
    if (part.type === 'numeric') {
      const got = MathParser.number(s.input);
      if (!Number.isFinite(got)) return { error: 'Enter a number only, without units, such as 0.25 or 2.5e-1.' };
      const want = part.answer(p);
      return { ok: Math.abs(got - want) <= (want === 0 ? 1e-9 : (part.tolerance || 0.02) * Math.abs(want)), why: 'Not quite. Check your arithmetic, units and powers of ten.' };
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
      if (Formats[part.type]) s.data = Formats[part.type].solve(part, state.params, s.data);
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

    // Tally each finished part by lesson and skill, for a future weak-skills dashboard.
    // Written responses are self-checked, so they are left out.
    if (s.done && part.type !== 'written') {
      const stats = progress.stats || (progress.stats = {});
      const entry = stats[`${active.lesson.id}|${part.skill}`] || (stats[`${active.lesson.id}|${part.skill}`] = { done: 0, firstTry: 0 });
      entry.done++;
      if (!s.revealed && s.tries === 1 && !s.hints) entry.firstTry++;
    }

    // Score the question as soon as its last part is finished.
    if (state.parts.every(x => x.done) && set.results[set.index] === undefined) {
      set.results[set.index] = state.clean;
      addBonus(set);
      if (set.results.length >= SET_SIZE && earned(set)) record(active.lesson.id).proficient = true;
    }
    renderQuestion();
  }

  function nextQuestion() {
    const set = currentSet();
    if (set.index >= set.ids.length) discardSet();
    else { set.index++; set.current = null; }
    renderQuestion();
    $('work').scrollTop = 0;
  }

  /* ---------- controls belonging to the extra formats ---------- */

  function formatControl(el, event) {
    const i = Number(el.dataset.part), state = currentSet().current;
    const part = currentPart().parts[i], s = state.parts[i];
    if (s.done) return;
    const redraw = Formats[part.type].act(part, s, state.params, el.dataset.x, el, event);
    save();
    if (redraw) renderQuestion();
  }
  $('question').addEventListener('click', e => {
    const el = e.target.closest('button[data-x], .plot[data-x]');
    if (el) formatControl(el, e);
  });
  ['input', 'change'].forEach(type => $('question').addEventListener(type, e => {
    const t = e.target.closest('[data-x]');
    if (!t || t.tagName === 'BUTTON' || t.classList.contains('plot')) return;
    // Text boxes and sliders report as they move. Everything else reports once, on change.
    if ((t.tagName === 'TEXTAREA' || t.type === 'range') === (type === 'input')) formatControl(t, e);
  }));

  /* ---------- progress backup ---------- */

  // Keeps only true/false flags and counts, so a file can never put anything else on the page.
  function cleanProgress(source) {
    const clean = {};
    for (const { id } of COURSE.flatMap(u => u.lessons)) {
      const r = source?.[id];
      if (r && (r.attempted || r.proficient)) clean[id] = { attempted: !!r.attempted, proficient: !!r.proficient, set: null };
    }
    const count = n => Number.isInteger(n) && n >= 0 ? n : 0;
    clean.stats = {};
    for (const [key, v] of Object.entries(source?.stats || {})) {
      const [lesson, skill] = key.split('|');
      if (QUESTIONS[lesson] && SKILLS[skill]) clean.stats[key] = { done: count(v?.done), firstTry: count(v?.firstTry) };
    }
    return clean;
  }

  function saveBackup() {
    const file = new Blob([JSON.stringify({ app: 'fieldline', progress: cleanProgress(progress) }, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = `fieldline-progress-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  async function loadBackup(file) {
    let data;
    try { data = JSON.parse(await file.text()); } catch { data = null; }
    if (data?.app !== 'fieldline' || typeof data.progress !== 'object') return alert('That file is not a Fieldline backup.');
    if (!confirm('Replace the progress in this browser with the backup?')) return;
    progress = cleanProgress(data.progress);
    save();
    renderDashboard();
  }

  $('save-btn').addEventListener('click', saveBackup);
  $('load-btn').addEventListener('click', () => $('load-file').click());
  $('load-file').addEventListener('change', async e => {
    if (e.target.files[0]) await loadBackup(e.target.files[0]);
    e.target.value = '';
  });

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
    if (t.closest('[data-x]') || !(t.dataset.part || String(t.name).startsWith('part-'))) return;
    const i = Number(t.type === 'radio' ? t.name.split('-')[1] : t.dataset.part);
    currentSet().current.parts[i].input = t.value;
    save();
    if (t.hasAttribute('data-symbolic')) preview(t);
  });
  $('question').addEventListener('keydown', e => {
    const t = e.target;
    if (e.key !== 'Enter' || t.tagName !== 'INPUT' || t.dataset.x || !(t.dataset.part || t.name.startsWith('part-'))) return;
    e.preventDefault();
    act('check', Number(e.target.type === 'radio' ? e.target.name.split('-')[1] : e.target.dataset.part));
  });

  $('sheet-btn').addEventListener('click', () => setSheet($('sheet').hidden));
  $('sheet-close').addEventListener('click', () => setSheet(false));
  $('menu-btn').addEventListener('click', () => setMenu(true));
  $('close-menu').addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setSheet(false); setMenu(false); } });
  $('question').addEventListener('toggle', e => { if (e.target.matches('.notes')) notesOpen = e.target.open; }, true);
  $('next-btn').addEventListener('click', nextQuestion);
  $('brand').addEventListener('click', showHome);
  $('dash-btn').addEventListener('click', showHome);
  $('missed-btn').addEventListener('click', showMissed);
  $('restart-btn').addEventListener('click', () => {
    discardSet();
    renderQuestion();
  });
  $('reset-btn').addEventListener('click', () => {
    if (confirm('Erase all progress?')) { progress = {}; save(); renderDashboard(); }
  });

  showHome();
})();
