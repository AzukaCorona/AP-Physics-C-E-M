/* Magnetic field diagram lessons. Positions are in grid units with y upward. T is String.raw. */
(() => {
  const T = String.raw;
  const MU0 = 4 * Math.PI * 1e-7;
  const mcq = (prompt, options, hints, explain, extra) => ({ type: 'mcq', prompt, options, hints, explain, ...extra });
  const part = (type, prompt, spec, hints, explain) => ({ type, prompt: () => prompt, hints: () => hints, explain: () => explain, ...spec });
  const q = (id, title, params, stem, ...parts) => ({ id, title, params, stem, parts });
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
