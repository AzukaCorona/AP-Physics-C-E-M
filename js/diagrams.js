/* Magnetic field diagram lessons. Positions are in grid units with y upward. T is String.raw. */
(() => {
  const T = String.raw;
  const MU0 = 4 * Math.PI * 1e-7;
  const mcq = (prompt, options, hints, explain, extra) => ({ type: 'mcq', prompt, options, hints, explain, ...extra });
  const part = (type, prompt, spec, hints, explain) => ({ type, prompt: () => prompt, hints: () => hints, explain: () => explain, ...spec });
  const q = (id, title, params, stem, ...parts) => ({ id, title, params, stem, parts });
  const pick = (...list) => list.map(([text, why], i) => i === 0 ? { text, correct: true } : { text, why });
  const add = (lesson, ...list) => QUESTIONS[lesson] = (QUESTIONS[lesson] || []).concat(list);

  /* ---------- drawing helpers (pixel coordinates) ---------- */
  const INK = '#3b3e45', FIELD = '#1865f2';
  const svg = (w, h, alt, body) => `<svg class="graph" viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}">${body}</svg>`;
  const line = (x1, y1, x2, y2, color = INK, dash = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2" stroke-dasharray="${dash}"/>`;
  const head = (x, y, angle, color = FIELD) => `<path fill="${color}" transform="translate(${x} ${y}) rotate(${angle})" d="M7 0L-5 -6L-5 6z"/>`;
  const current = (x, y, out) => `<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="${INK}" stroke-width="2"/>` +
    (out ? `<circle cx="${x}" cy="${y}" r="3.5" fill="${INK}"/>` : line(x - 6, y - 6, x + 6, y + 6) + line(x - 6, y + 6, x + 6, y - 6));
  const text = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
  const bar = (x, y, northRight) => `<rect x="${x - 55}" y="${y - 16}" width="110" height="32" fill="#fff" stroke="${INK}" stroke-width="2"/>` + text(x - 30, y + 5, northRight ? 'S' : 'N') + text(x + 30, y + 5, northRight ? 'N' : 'S');

  // Circles around a wire. ccw is as seen on the page.
  const rings = (radii, ccw, alt) => svg(220, 200, alt, radii.map(r => `<circle cx="110" cy="100" r="${r}" fill="none" stroke="${FIELD}" stroke-width="2"/>` + head(110, 100 - r, ccw ? 180 : 0)).join(''));
  const spokes = (out, alt) => svg(220, 200, alt, Array.from({ length: 8 }, (_, k) => {
    const a = k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
    return line(110 + 18 * c, 100 + 18 * s, 110 + 88 * c, 100 + 88 * s, FIELD) + head(110 + 55 * c, 100 + 55 * s, k * 45 + (out ? 0 : 180));
  }).join(''));
  const withWire = (picture, out) => picture.replace('</svg>', current(110, 100, out) + '</svg>');
  // Loops above and below a bar magnet. Outside the magnet the arrows run from north to south.
  const magnetLoops = (northRight, correct, alt) => {
    const toRight = correct ? !northRight : northRight;
    return svg(320, 220, alt, [34, 70].map(h => [-1, 1].map(side => `<path d="M105 110C5 ${110 + side * h * 1.35} 315 ${110 + side * h * 1.35} 215 110" fill="none" stroke="${FIELD}" stroke-width="2"/>` + head(160, 110 + side * h * 1.01, toRight ? 0 : 180)).join('')).join('') + bar(160, 110, northRight));
  };
  const magnetRadial = (northRight, alt) => svg(320, 220, alt, [105, 215].map(x => {
    const out = (x === 215) === northRight;
    return Array.from({ length: 6 }, (_, k) => {
      const a = (x === 215 ? -75 : 105) + k * 30, c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
      return line(x, 110, x + 75 * c, 110 + 75 * s, FIELD) + head(x + 50 * c, 110 + 50 * s, a + (out ? 0 : 180));
    }).join('');
  }).join('') + bar(160, 110, northRight));
  const magnetStraight = (northRight, alt) => svg(320, 220, alt, [50, 80, 140, 170].map(y => line(30, y, 290, y, FIELD) + head(160, y, northRight ? 0 : 180)).join('') + bar(160, 110, northRight));
  const picture = (html, correct, why) => ({ text: html, correct, why });

  /* ---------- 12.x Field lines and page notation ---------- */
  add('unit5_lesson11',
    q('lines_wire', 'Field lines of a wire', { c: { choices: ['out of', 'into'] } },
      p => `A long straight wire carries current ${p.c} the page.`,
      mcq(() => 'Which diagram shows its magnetic field lines?', p => {
        const out = p.c === 'out of';
        return [
          picture(withWire(rings([30, 52, 88], out, 'Circles spreading farther apart outward, ' + (out ? 'counterclockwise' : 'clockwise')), out), true),
          picture(withWire(rings([30, 52, 88], !out, 'Circles spreading farther apart outward, ' + (out ? 'clockwise' : 'counterclockwise')), out), false, 'Check the direction with your right thumb along the current.'),
          picture(withWire(spokes(out, 'Straight radial lines'), out), false, 'Radial lines are the electric field of a line of charge.'),
          picture(withWire(rings([30, 59, 88], out, 'Evenly spaced circles'), out), false, 'The field weakens with distance, so the lines must spread apart.')
        ];
      }, () => ['Point your right thumb along the current.', 'Line spacing shows field strength.'], () => 'Circles around the wire, farther apart where the field is weaker.', { grid: true })),
    q('lines_magnet', 'Field lines of a bar magnet', { n: { choices: ['left', 'right'] } },
      p => `A bar magnet has its north pole on the ${p.n}.`,
      mcq(() => 'Which diagram shows the field lines outside it?', p => {
        const r = p.n === 'right';
        return [
          picture(magnetLoops(r, true, 'Loops running from the north pole to the south pole'), true),
          picture(magnetLoops(r, false, 'Loops running from the south pole to the north pole'), false, 'Outside a magnet, lines run from north to south.'),
          picture(magnetRadial(r, 'Straight lines radiating from each pole'), false, 'Magnetic field lines curve around and close on themselves.'),
          picture(magnetStraight(r, 'Parallel straight lines'), false, 'A magnet does not make a uniform field.')
        ];
      }, () => ['Magnetic field lines form closed loops.'], () => 'Closed loops, from north to south outside the magnet.', { grid: true })),
    q('page_wire', 'Dots and crosses beside a wire', { d: { choices: ['up', 'down'] } },
      p => `A long wire lies in the page and carries current ${p.d} the page.`,
      part('vectors', 'Mark the field direction at each point. Choose out of the page or into the page.', {
        figure: p => [{ kind: 'wire', up: p.d === 'up' }], points: () => [{ x: -1.5, y: 0, label: 'A' }, { x: 1.5, y: 0, label: 'B' }],
        answer: p => (p.d === 'up' ? [8, 9] : [9, 8]).map(d => ({ d }))
      }, ['Wrap your right hand around the wire with your thumb along the current.'], 'The field comes out on one side of the wire and goes in on the other.')),
    q('read_crosses', 'Reading a field diagram', { b: { choices: ['out', 'in'] }, v: { choices: ['right', 'left', 'up', 'down'] }, c: { choices: ['positive', 'negative'] } },
      p => `A ${p.c} charge moves ${p.v} through the uniform field shown.` + svg(300, 200, `A uniform field pointing ${p.b === 'out' ? 'out of' : 'into'} the page, with a charge moving ${p.v}.`,
        [50, 150, 250].map(x => [40, 160].map(y => current(x, y, p.b === 'out')).join('')).join('') +
        `<g transform="translate(150 100)"><circle r="7" fill="#c02626"/>${(() => { const a = { right: 0, down: 90, left: 180, up: 270 }[p.v]; return `<g transform="rotate(${a})">${line(8, 0, 40, 0)}${head(40, 0, 0, INK)}</g>`; })()}</g>`),
      mcq(() => 'Which way is the magnetic force?', p => {
        // v x B with B along ±z: (vx, vy) -> (vy, -vx) times the signs of B and q.
        const V = { right: [1, 0], left: [-1, 0], up: [0, 1], down: [0, -1] }, s = (p.b === 'out' ? 1 : -1) * (p.c === 'positive' ? 1 : -1);
        const F = [V[p.v][1] * s, -V[p.v][0] * s], right = Object.keys(V).find(k => V[k][0] === F[0] && V[k][1] === F[1]);
        return ['right', 'left', 'up', 'down'].map(d => ({ text: d[0].toUpperCase() + d.slice(1), correct: d === right, why: 'A dot is out of the page and a cross is into it. Then use the right-hand rule and the sign of the charge.' }));
      }, () => ['Dots point out of the page, crosses point in.'], () => T`$\vec F = q\vec v\times\vec B$.`)));

  /* ---------- 12.x Field vectors and superposition ---------- */
  const wires = (...list) => () => list;
  const twoWire = p => [{ kind: 'current', x: -1, y: 0, out: true, label: '1' }, { kind: 'current', x: 1, y: 0, out: p.s === 'the same direction', label: '2' }];
  const P = () => [{ x: 0, y: 1, label: 'P' }];
  add('unit5_lesson12',
    q('vectors_wire', 'Draw the field of a wire', { c: { choices: ['out of', 'into'] } },
      p => `A long wire carries current ${p.c} the page. Point C is twice as far from the wire as A and B.`,
      part('vectors', 'Draw the field vector at each point. Arrow length shows relative strength.', {
        figure: p => [{ kind: 'current', x: 0, y: 0, out: p.c === 'out of' }], points: () => [{ x: 1, y: 0, label: 'A' }, { x: 0, y: 1, label: 'B' }, { x: -2, y: 0, label: 'C' }],
        answer: p => (p.c === 'out of' ? [2, 4, 6] : [6, 0, 2]).map((d, k) => ({ d, len: k === 2 ? 1 : 2 }))
      }, ['Each vector is tangent to a circle around the wire.', T`$B \propto 1/r$`], 'Tangent to the circles, and half as long at twice the distance.')),
    q('superpose', 'Adding two fields', { s: { choices: ['the same direction', 'opposite directions'] } },
      p => `Wire 1 carries current out of the page. Wire 2 carries an equal current in ${p.s}. Point P is the same distance from both.`,
      part('vectors', 'Draw the field at P from <b>wire 1 only</b>. Use a short arrow.', { figure: twoWire, points: P, answer: () => [{ d: 3, len: 1 }] },
        ['Draw the line from wire 1 to P. The field is perpendicular to it.'], 'Perpendicular to the line from wire 1, counterclockwise around it.'),
      part('vectors', 'Draw the field at P from <b>wire 2 only</b>. Use a short arrow.', { figure: twoWire, points: P, answer: p => [{ d: p.s === 'the same direction' ? 5 : 1, len: 1 }] },
        ['Now use the line from wire 2 to P.'], 'Perpendicular to the line from wire 2.'),
      part('vectors', 'Add them head to tail and draw the <b>net</b> field at P. Use a long arrow if it is longer than either one.', { figure: twoWire, points: P, answer: p => [{ d: p.s === 'the same direction' ? 4 : 2, len: 2 }] },
        ['One pair of components cancels and the other adds.'], 'The net vector is longer than each part.')),
    q('vectors_magnet', 'Draw the field of a magnet', { n: { choices: ['left', 'right'] } },
      p => `A bar magnet has its north pole on the ${p.n}.`,
      part('vectors', 'Draw the field direction at each point. Lengths are not graded.', {
        figure: p => [{ kind: 'magnet', northRight: p.n === 'right' }], points: () => [{ x: -2, y: 0, label: 'A' }, { x: 0, y: 1.2, label: 'B' }, { x: 2, y: 0, label: 'C' }],
        answer: p => (p.n === 'right' ? [0, 4, 0] : [4, 0, 4]).map(d => ({ d }))
      }, ['Trace a field line out of the north pole and back into the south pole.'], 'Along the axis the field points from S toward N. Above the middle it points back.')),
    q('vectors_midpoint', 'Between two wires', { s: { choices: ['the same direction', 'opposite directions'] } },
      p => `Wire 1 carries current out of the page. Wire 2 carries an equal current in ${p.s}. M is the midpoint.`,
      part('vectors', 'Draw the net field at M and at N. Choose "zero" where the field vanishes.', {
        figure: twoWire, points: () => [{ x: 0, y: 0, label: 'M' }, { x: 2, y: 0, label: 'N' }],
        answer: p => p.s === 'the same direction' ? [{ d: 10 }, { d: 2 }] : [{ d: 2 }, { d: 6 }]
      }, ['Find each wire’s field first.', 'The nearer wire wins outside the pair.'], 'Add the two vectors at each point. Lengths are not graded here.')));

  /* ---------- 12.x Amperian loops and field graphs ---------- */
  const loopBox = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#c02626" stroke-width="3" stroke-dasharray="7 5"/>`;
  const loopRing = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#c02626" stroke-width="3" stroke-dasharray="7 5"/>`;
  const solenoid = out => [30, 70, 110, 150, 190, 230, 270].map(x => current(x, 50, out) + current(x, 150, !out)).join('');
  const toroid = () => Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6, c = Math.cos(a), s = Math.sin(a); return current(110 + 45 * c, 110 + 45 * s, true) + current(110 + 90 * c, 110 + 90 * s, false); }).join('');
  add('unit5_lesson13',
    q('loop_solenoid', 'A loop for a solenoid', { c: { choices: ['out', 'in'] } },
      p => `The cross-section of a long solenoid is shown in each diagram. The current comes ${p.c === 'out' ? 'out of the page' : 'into the page'} along the top row and returns along the bottom.`,
      mcq(() => 'Which Amperian loop (dashed) lets you find the field inside?', p => {
        const show = (alt, loop) => svg(300, 200, alt, solenoid(p.c === 'out') + loop);
        return [
          picture(show('A rectangle crossing the top row, one side inside and one outside', loopBox(90, 20, 120, 80)), true),
          picture(show('A rectangle entirely inside', loopBox(90, 75, 120, 50)), false, 'It encloses no current, so it cannot give the field strength.'),
          picture(show('A rectangle enclosing both rows', loopBox(90, 20, 120, 160)), false, 'The currents in the two rows cancel, and neither long side is inside.'),
          picture(show('A circle around part of the top row', loopRing(150, 50, 45)), false, 'The field is not constant or simply directed along this path.')
        ];
      }, () => ['One side should run along the field, inside.'], () => 'The inside side gives BL, the outside side contributes nothing, and the loop encloses nL turns.', { grid: true })),
    q('loop_wire', 'A loop for a straight wire', { c: { choices: ['out of', 'into'] } },
      p => `A long wire carries current ${p.c} the page.`,
      mcq(() => 'Which Amperian loop lets you solve for the field?', p => {
        const show = (alt, loop) => svg(220, 200, alt, current(110, 100, p.c === 'out of') + loop);
        return [
          picture(show('A circle centered on the wire', loopRing(110, 100, 65)), true),
          picture(show('A circle off center', loopRing(138, 100, 65)), false, 'The field is not constant along an off-center circle.'),
          picture(show('A square around the wire', loopBox(50, 40, 120, 120)), false, "Ampère's law holds, but B changes along each side."),
          picture(show('A circle beside the wire', loopRing(165, 100, 40)), false, 'It encloses no current.')
        ];
      }, () => ['You want B constant and parallel to the path.'], () => 'A concentric circle follows a field line.', { grid: true })),
    q('loop_toroid', 'A loop for a toroid', { N: { choices: [200, 500] } },
      p => `A toroid with ${p.N} turns is shown in cross-section.`,
      mcq(() => 'Which Amperian loop gives the field inside the windings?', () => {
        const show = (alt, r) => svg(220, 220, alt, toroid() + loopRing(110, 110, r));
        return [
          picture(show('A circle running between the two rings of wire', 67), true),
          picture(show('A small circle in the central hole', 25), false, 'It encloses no current.'),
          picture(show('A circle outside the whole toroid', 107), false, 'The net enclosed current is zero there.'),
          picture(svg(220, 220, 'A small circle around one wire', toroid() + loopRing(200, 110, 18)), false, 'That loop does not follow the field inside the toroid.')
        ];
      }, () => ['Which loop encloses each turn exactly once?'], () => 'The middle circle encloses N currents in one direction.', { grid: true })),
    q('loop_enclosed', 'What does the loop enclose?', { k: { choices: [3, 4, 5] }, I: { choices: [2, 3, 5] } },
      p => `The dashed loop surrounds part of the top row of a solenoid. Each wire carries ${p.I} A.` + svg(300, 120, `A dashed rectangle enclosing ${p.k} wires.`,
        [30, 70, 110, 150, 190, 230, 270].map(x => current(x, 60, true)).join('') + loopBox(50, 30, p.k * 40, 60)),
      { type: 'numeric', unit: 'A', prompt: () => 'Find the enclosed current.', answer: p => p.k * p.I, hints: () => ['Count the wires inside the loop.'], explain: p => T`$I_{enc} = ${p.k}\times${p.I} = ${p.k * p.I}\text{ A}$` },
      { type: 'numeric', unit: 'µT·m', prompt: () => T`Find $\oint\vec B\cdot d\vec l$ for this loop, taking it in the positive sense.`, answer: p => MU0 * p.k * p.I * 1e6, hints: () => [T`$\oint\vec B\cdot d\vec l = \mu_0I_{enc}$`], explain: p => T`$\mu_0(${p.k * p.I}) = ${sci(MU0 * p.k * p.I * 1e6)}\ \mu\text{T}\cdot\text{m}$` }),
    q('coax_sketch', 'Sketch: coaxial cable', { R: { choices: ['R', 'a', 'b'] } },
      p => T`A solid inner wire of radius $${p.R}$ carries current $I$ uniformly. A thin shell of radius $2${p.R}$ carries $I$ back. $B_0$ is the field at $r=${p.R}$.`,
      part('sketch', 'Sketch the field against distance from the axis.', {
        axes: p => ({ xLabel: 'r', yLabel: 'B', xTicks: ['0', p.R, '2' + p.R, '3' + p.R], levels: [{ v: 0, label: '0' }, { v: 0.5, label: 'B₀/2' }, { v: 1, label: 'B₀' }] }),
        answer: () => [[0, 2, 0], [2, 1, 1], [0, 0, 0]]
      }, ['What current is enclosed in each region?'], 'Rises linearly, falls as 1/r, and is zero outside the shell.')),
    q('by_graph', 'Field along a line', { s: { choices: ['the same direction', 'opposite directions'] } },
      p => `Wires cross the x-axis at x = −1 and x = +1. The left one carries current out of the page, and the right one an equal current in ${p.s}.`,
      { type: 'graph_mcq', prompt: () => T`Which graph shows $B_y$ along the $x$-axis?`, hints: () => ['Check the sign just to each side of each wire, and the midpoint.'], explain: () => 'Add the two 1/r fields with their signs.',
        axes: () => ({ xLabel: 'x', yLabel: 'By (relative)', xRange: [-3, 3], yRange: [-4, 4] }),
        options: p => {
          const s = p.s === 'the same direction' ? 1 : -1;
          const f = sign => x => 1 / (x + 1) + sign / (x - 1);
          return [{ fn: f(s), correct: true }, { fn: f(-s), why: 'That is for the other current arrangement.' }, { fn: x => -f(s)(x), why: 'Every direction is reversed. Check the right-hand rule.' }, { fn: x => Math.abs(f(s)(x)), why: 'A component can be negative.' }];
        } }));

  /* ---------- reading field lines ---------- */
  const W = 360, H = 260, PX = x => 180 + 60 * x, PY = y => 130 - 60 * y;
  const path = (points, extra = '') => `<path d="${points.map(([x, y], i) => `${i ? 'L' : 'M'}${PX(x).toFixed(1)} ${PY(y).toFixed(1)}`).join('')}" fill="none" stroke="${FIELD}" stroke-width="2" ${extra}/>`;
  const headAt = (a, b) => head(PX(a[0]), PY(a[1]), Math.atan2(PY(b[1]) - PY(a[1]), PX(b[0]) - PX(a[0])) * 180 / Math.PI);
  const dot = (x, y, label) => `<circle cx="${PX(x)}" cy="${PY(y)}" r="4.5" fill="#c02626"/>` + text(PX(x) + 11, PY(y) - 7, label);
  const hidden = (x, y, label) => `<circle cx="${PX(x)}" cy="${PY(y)}" r="12" fill="#d7dae0" stroke="${INK}" stroke-width="2"/>` + text(PX(x), PY(y) + 4, label);
  const circle = (r, ccw) => Array.from({ length: 97 }, (_, i) => { const a = (ccw ? 1 : -1) * i * Math.PI / 48; return [r * Math.cos(a), r * Math.sin(a)]; });
  const circles = ccw => [0.45, 0.85, 1.5].map(r => { const c = circle(r, ccw); return path(c) + headAt(c[12], c[13]); }).join('');

  // Follows the real field of two long wires at x = ±1, so the picture is physically correct.
  function trace(start, currents) {
    const unit = ([x, y]) => {
      let bx = 0, by = 0;
      currents.forEach(([wx, s]) => { const r2 = (x - wx) ** 2 + y * y; bx -= s * y / r2; by += s * (x - wx) / r2; });
      const m = Math.hypot(bx, by) || 1;
      return [bx / m, by / m];
    };
    const walk = step => {
      const out = [start];
      let p = start;
      for (let i = 0; i < 2500; i++) {
        const k = unit(p), mid = unit([p[0] + k[0] * step / 2, p[1] + k[1] * step / 2]);
        p = [p[0] + mid[0] * step, p[1] + mid[1] * step];
        out.push(p);
        if (i > 20 && Math.hypot(p[0] - start[0], p[1] - start[1]) < Math.abs(step)) return { out: [...out, start], closed: true };
        if (Math.abs(p[0]) > 4 || Math.abs(p[1]) > 3) break;
      }
      return { out, closed: false };
    };
    const forward = walk(0.02);
    return forward.closed ? forward.out : [...walk(-0.02).out.reverse(), ...forward.out];
  }
  const cache = {};
  function pairLines(same) {
    const currents = [[-1, 1], [1, same ? 1 : -1]];
    const seeds = same ? [1.25, 1.55, 0.5, -1.25, -1.55, -0.5, 2.15, 2.6] : [1.3, 1.6, 0.55, 0.15, 0, -1.3, -1.6, -0.55, -0.15];
    return cache[same] || (cache[same] = seeds.map(x => {
      const line = trace([x, 0.001], currents), at = line.reduce((best, p, i) => Math.abs(p[0] - x) + Math.abs(p[1]) < Math.abs(line[best][0] - x) + Math.abs(line[best][1]) ? i : best, 0);
      const i = Math.min(at, line.length - 3);
      return path(line) + headAt(line[i], line[i + 2]); // two steps, so a repeated start point cannot skew the arrow
    }).join(''));
  }

  // Parallel-ish lines that bunch together toward one side.
  const funnel = toRight => {
    const gap = x => 1 - 0.27 * (toRight ? x : -x);
    return [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map(y => {
      const pts = Array.from({ length: 41 }, (_, i) => { const x = -2.4 + i * 0.12; return [x, y * gap(x) * 0.8]; });
      return path(pts) + headAt(pts[20], pts[21]);
    }).join('');
  };

  const faulty = kind => {
    const ring = (r, cx = 0) => circle(r, true).map(([x, y]) => [x + cx, y]);
    const good = (pts, i = 24) => path(pts) + headAt(pts[i], pts[i + 1]);
    let body = good(ring(0.45));
    if (kind === 'cross') body += good(ring(0.9)) + good(ring(0.9, 0.8), 0);
    if (kind === 'gap') body += good(ring(0.9)) + good(ring(1.5).slice(8, 76));
    if (kind === 'arrows') body += good(ring(0.9)) + headAt(ring(0.9)[73], ring(0.9)[72]) + good(ring(1.5));
    return body + current(180, 130, true);
  };
  const FAULTS = { cross: 'Two field lines cross', gap: 'A field line starts and stops in empty space', arrows: 'One field line has arrows that oppose each other' };

  const AT = { top: [0, 1.5], bottom: [0, -1.5], left: [-1.5, 0], right: [1.5, 0] };
  add('unit5_lesson11',
    q('line_strength', 'Strength from line spacing', { s: { choices: ['right', 'left'] } },
      p => { const toRight = p.s === 'right', x = v => toRight ? v : -v;
        return 'The diagram shows magnetic field lines in a region.' + svg(W, H, `Field lines bunching together toward the ${p.s}, with points A, B, C and D.`, funnel(toRight) + dot(x(-1.8), 0, 'A') + dot(x(0), 0, 'B') + dot(x(1.8), 0, 'C') + dot(x(0), 0.5, 'D')); },
      part('rank', 'Rank the field strength at the four points.', { items: () => [{ text: 'Point A', value: 1 }, { text: 'Point B', value: 2 }, { text: 'Point C', value: 3 }, { text: 'Point D', value: 2 }] },
        ['Closer lines mean a stronger field.', 'B and D are at the same place along the lines.'], 'The field is strongest where the lines are closest. B and D see the same spacing.')),
    q('line_source', 'What made these lines?', { c: { choices: ['counterclockwise', 'clockwise'] } },
      p => 'A long wire, hidden by the gray disk, is perpendicular to the page.' + svg(W, H, `Circular field lines running ${p.c}.`, circles(p.c === 'counterclockwise') + hidden(0, 0, '?')),
      mcq(() => 'Which way does the hidden current flow?', p => { const out = p.c === 'counterclockwise'; return [{ text: 'Out of the page', correct: out }, { text: 'Into the page', correct: !out }].map(o => ({ ...o, why: 'Curl your right fingers along the arrows and see where your thumb points.' })); },
        () => ['Use the right-hand rule in reverse.'], () => 'Counterclockwise lines mean current out of the page, and clockwise lines mean into it.')),
    q('line_reading', 'Using the lines at a point', { c: { choices: ['counterclockwise', 'clockwise'] }, at: { choices: ['top', 'bottom', 'left', 'right'] } },
      p => 'The field lines of a long hidden wire are shown, with a point P.' + svg(W, H, `Circular field lines running ${p.c}, with point P at the ${p.at}.`, circles(p.c === 'counterclockwise') + hidden(0, 0, '?') + dot(...AT[p.at], 'P')),
      mcq(() => "Which way does a compass's north end point at P?", p => {
        const ccw = { top: 'Left', bottom: 'Right', left: 'Down', right: 'Up' }[p.at], flip = { Left: 'Right', Right: 'Left', Up: 'Down', Down: 'Up' };
        const right = p.c === 'counterclockwise' ? ccw : flip[ccw];
        return ['Up', 'Down', 'Left', 'Right'].map(d => ({ text: d, correct: d === right, why: 'The field is tangent to the line through P, in the direction of its arrow.' }));
      }, () => ['Follow the arrow on the circle through P.'], () => 'The compass lines up with the tangent to the field line.'),
      mcq(() => 'A proton at P moves out of the page. Which way is the magnetic force on it?', p => {
        const inward = { top: 'Down', bottom: 'Up', left: 'Right', right: 'Left' }[p.at], flip = { Left: 'Right', Right: 'Left', Up: 'Down', Down: 'Up' };
        const right = p.c === 'counterclockwise' ? inward : flip[inward];
        return ['Up', 'Down', 'Left', 'Right'].map(d => ({ text: d, correct: d === right, why: T`Cross the velocity, out of the page, into the field you just found.` }));
      }, () => [T`$\vec F = q\vec v\times\vec B$`], () => 'A current parallel to the wire is attracted to it, and an antiparallel one is repelled.')),
    q('line_error', 'Spot the mistake', { k: { choices: Object.keys(FAULTS) } },
      p => 'A student draws the magnetic field lines of a wire carrying current out of the page. The drawing has one mistake.' + svg(W, H, 'A student drawing of field lines around a wire.', faulty(p.k)),
      mcq(() => 'What is wrong?', p => [
        ...Object.entries(FAULTS).map(([k, t]) => ({ text: t, correct: k === p.k, why: 'Look again. The drawing does not have that problem.' })),
        { text: 'Field lines around a wire should be straight and radial', correct: false, why: 'Magnetic field lines circle a current.' }
      ], () => ['Magnetic field lines are closed loops with one direction at every point.'], p => ({ cross: 'Where lines cross, the field would have two directions.', gap: 'Magnetic field lines never begin or end.', arrows: 'The field cannot reverse along a single loop around a wire.' })[p.k])),
    q('line_pair', 'Two hidden wires', { s: { choices: ['same', 'opposite'] } },
      p => 'Two long wires with equal currents are perpendicular to the page. Their current directions are hidden.' + svg(W, H, p.s === 'same' ? 'Field lines where large loops surround both wires and the lines avoid the midpoint.' : 'Field lines crowded between the two wires, with no loops surrounding both.', pairLines(p.s === 'same') + hidden(-1, 0, '1') + hidden(1, 0, '2')),
      mcq(() => 'How do the currents compare?', p => [{ text: 'Same direction', correct: p.s === 'same' }, { text: 'Opposite directions', correct: p.s !== 'same' }].map(o => ({ ...o, why: 'Check whether any loop surrounds both wires, and what happens between them.' })),
        () => ['Loops that surround both wires mean a net enclosed current.'], () => 'Loops around both wires show a net current. Opposite equal currents have none.'),
      mcq(() => 'What force do the wires exert on each other?', p => pick([p.s === 'same' ? 'They attract' : 'They repel'], [p.s === 'same' ? 'They repel' : 'They attract', 'Use your answer about the current directions.'], ['No force', 'Each wire sits in the field of the other.']),
        () => ['Compare the field between the wires with the field outside them.'], () => 'Parallel currents attract. Antiparallel currents repel, with the field crowded between them.')));

  /* ---------- a picture for the 8.4 line-counting question ---------- */
  const count = QUESTIONS.unit1_lesson4.find(x => x.id === 'line_count'), words = count.stem;
  const stubs = (cx, n, out, label) => Array.from({ length: n }, (_, i) => {
    const a = (i + 0.5) * 2 * Math.PI / n, c = Math.cos(a), sn = Math.sin(a);
    return line(cx + 16 * c, 90 + 16 * sn, cx + 70 * c, 90 + 70 * sn, FIELD) + head(cx + 48 * c, 90 + 48 * sn, a * 180 / Math.PI + (out ? 0 : 180));
  }).join('') + `<circle cx="${cx}" cy="90" r="15" fill="#fff" stroke="${INK}" stroke-width="2"/>` + text(cx, 95, label);
  count.stem = p => words(p) + svg(360, 180, `${p.n} lines pointing out of charge A and 4 pointing into charge B.`, stubs(90, p.n, true, 'A') + stubs(270, 4, false, 'B')) + '<small>Only the part of each line near its charge is drawn.</small>';

  const note = (idea, equations, example) => ({ idea, equations, example });
  Object.assign(NOTES, {
    unit5_lesson11: note('Field lines are closed loops that never cross and crowd where the field is strong. A dot means out of the page and a cross means into it.',
      [T`$\odot$ out of the page, $\otimes$ into the page`], 'Around a current coming out of the page, the field circles counterclockwise.'),
    unit5_lesson12: note('A field vector shows direction and, by its length, strength. For several sources, draw each vector and add them head to tail.',
      [T`$\vec B_{net} = \sum\vec B_i$`, T`Long wire: $B = \dfrac{\mu_0I}{2\pi r}$`], 'Midway between equal currents in the same direction, the two vectors cancel.'),
    unit5_lesson13: note('Choose a loop on which the field is constant and parallel, or perpendicular, or zero. Then count the current passing through it.',
      [T`$\displaystyle\oint\vec B\cdot d\vec l = \mu_0I_{enc}$`], 'For a solenoid, use a rectangle with one side inside and one outside.')
  });
})();
