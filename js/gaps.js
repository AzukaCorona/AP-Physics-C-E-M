/* The magnetic fields and dipoles lesson, plus questions filling topic gaps. Loaded after the unit files. */
(() => {
  const T = String.raw;
  const E0 = 1.602e-19, ME = 9.109e-31;
  const dec = x => Number(x.toPrecision(3));
  const num = (prompt, unit, answer, hints, explain) => ({ type: 'numeric', prompt, unit, answer, hints, explain });
  const sym = (prompt, vars, answer, hints, explain) => ({ type: 'symbolic', prompt, vars, answer, hints, explain });
  const mcq = (prompt, options, hints, explain) => ({ type: 'mcq', prompt, options, hints, explain });
  const part = (type, prompt, spec, hints, explain) => ({ type, prompt: () => prompt, hints: () => hints, explain: () => explain, ...spec });
  const q = (id, title, params, stem, ...parts) => ({ id, title, params, stem, parts });
  const add = (lesson, ...list) => QUESTIONS[lesson] = (QUESTIONS[lesson] || []).concat(list);
  const pick = (...list) => list.map(([text, why], i) => i === 0 ? { text, correct: true } : { text, why });

  /* ---------- 12.1 Magnetic fields and dipoles (new lesson) ---------- */
  const magnet = north => `<svg class="graph" viewBox="0 0 360 90" role="img" aria-label="A horizontal bar magnet with its north pole on the ${north}."><rect x="110" y="30" width="140" height="34" fill="#fff" stroke="#3b3e45" stroke-width="2"/><path d="M180 30v34" stroke="#3b3e45"/><text x="140" y="52">${north === 'left' ? 'N' : 'S'}</text><text x="212" y="52">${north === 'left' ? 'S' : 'N'}</text></svg>`;
  add('unit5_lesson10',
    q('cut_magnet', 'Cutting a magnet', { n: { choices: [2, 3, 4] } },
      p => `A bar magnet is cut crosswise into ${p.n} pieces.`,
      mcq(() => 'What do you get?', p => pick([`${p.n} magnets, each with a north and a south pole`], ['Separate north poles and south poles', 'Isolated magnetic poles have never been observed.'], ['Pieces with no magnetism', 'The aligned atomic dipoles are still aligned.'], ['One north piece, one south piece, and the rest unmagnetized', 'Every piece keeps its own pair of poles.']),
        () => ['Magnetism comes from many tiny dipoles.'], () => 'Each piece is still a dipole.')),
    q('compass_direction', 'Which way does the compass point?', { north: { choices: ['left', 'right'] }, at: { choices: ['past the left end, on the axis', 'past the right end, on the axis', 'directly above the middle', 'directly below the middle'] } },
      p => `A small compass is placed ${p.at} of this magnet. Ignore Earth's field.` + magnet(p.north),
      mcq(() => "Which way does the compass needle's north end point?", p => {
        const other = p.north === 'left' ? 'right' : 'left';
        const right = p.at.includes('axis') ? p.north : other;
        const label = d => ({ left: 'To the left', right: 'To the right', up: 'Up', down: 'Down' })[d];
        return ['left', 'right', 'up', 'down'].map(d => d === right ? { text: label(d), correct: true } : { text: label(d), why: 'Trace a field line: out of the north pole, around, and into the south pole.' });
      }, () => ['A compass lines up with the field.', 'Outside a magnet, field lines run from north to south.'], () => 'On the axis the field points the same way as from S to N inside the magnet. Beside the middle it points back the other way.')),
    q('pole_forces', 'Two magnets', { a: { choices: ['north', 'south'] }, b: { choices: ['north', 'south'] } },
      p => `The ${p.a} pole of one magnet is brought near the ${p.b} pole of another.`,
      mcq(() => 'What happens?', p => pick([p.a === p.b ? 'They repel' : 'They attract'], [p.a === p.b ? 'They attract' : 'They repel', 'Compare the two poles.'], ['There is no force', 'Each magnet sits in the field of the other.']),
        () => ['Poles behave like this much as charges do.'], () => 'Like poles repel and unlike poles attract.')),
    q('field_line_facts', 'Field lines around a magnet', { s: { choices: ['bar magnet', 'short solenoid', 'small current loop'] } },
      p => `Consider the magnetic field of a ${p.s}, which acts as a dipole.`,
      part('select', 'Which statements are true?', { items: () => [
        { text: 'Its field lines form closed loops', correct: true },
        { text: 'The field is stronger where the lines are closer together', correct: true },
        { text: 'Outside, the lines run from the north end to the south end', correct: true },
        { text: 'The lines start on the north end and stop on the south end', correct: false, why: 'They continue through the inside and close on themselves.' },
        { text: 'Two field lines can cross where the field is strong', correct: false, why: 'The field has one direction at each point.' }
      ] }, ['Compare with electric field lines, which begin and end on charges.'], 'Magnetic field lines never begin or end.')),
    q('closed_surface_b', 'Flux around one pole', { s: { choices: ['north', 'south'] } },
      p => `A closed surface surrounds only the ${p.s} end of a bar magnet, cutting through the magnet.`,
      part('cer', 'What is the net magnetic flux through the surface? Build an argument.', { groups: p => [
        ['It is zero', p.s === 'north' ? 'It is positive' : 'It is negative', 'It equals the pole strength divided by the permittivity'],
        ['Every field line leaving the surface also enters it, including through the magnet', `Field lines only ${p.s === 'north' ? 'leave' : 'enter'} a ${p.s} pole`, 'The field is zero inside the magnet'],
        [T`There are no magnetic monopoles, so $\oint\vec B\cdot d\vec A = 0$`, 'A pole acts as a magnetic charge', 'Flux depends only on the surface area']
      ] }, ['Follow one field line all the way around.'], T`Gauss's law for magnetism: $\oint\vec B\cdot d\vec A=0$.`)));
  NOTES.unit5_lesson10 = {
    idea: 'Magnets are dipoles with a north and a south pole that cannot be separated. Field lines form closed loops, and a compass or other dipole lines up with the field.',
    equations: [T`$\displaystyle\oint\vec B\cdot d\vec A = 0$`],
    example: 'Outside a bar magnet the lines run from north to south. Inside they run from south to north, closing the loop.'
  };

  /* ---------- 8.2 charging by friction ---------- */
  add('unit1_lesson1', q('friction', 'Charging by rubbing', { N: { min: 2, max: 9, decimals: 1 }, pair: { choices: ['glass rod|silk cloth', 'acrylic rod|wool cloth'] } },
    p => T`A neutral ${p.pair.split('|')[0]} is rubbed with a neutral ${p.pair.split('|')[1]}. $${p.N}\times10^{10}$ electrons move from the rod to the cloth.`,
    num(() => 'What is the charge on the rod? Include the sign.', 'nC', p => p.N * 1e10 * E0 * 1e9, () => ['Losing electrons leaves which sign?', T`$Q = Ne$`], p => T`$Q = +${sci(p.N * 1e10 * E0 * 1e9)}\text{ nC}$`),
    num(() => 'What is the charge on the cloth? Include the sign.', 'nC', p => -p.N * 1e10 * E0 * 1e9, () => ['Total charge is conserved.'], p => T`$Q = -${sci(p.N * 1e10 * E0 * 1e9)}\text{ nC}$`)));

  /* ---------- 8.3 sideways deflection ---------- */
  const fall = p => 0.5 * E0 * p.E / ME * (p.L / 100 / (p.v * 1e7)) ** 2 * 1000;
  add('unit1_lesson4', q('deflection', 'A deflected electron', { E: { choices: [500, 1000, 2000] }, v: { choices: [1, 2, 3] }, L: { choices: [5, 8, 10] } },
    p => T`An electron moving horizontally at $${p.v}\times10^{7}\text{ m/s}$ enters plates $${p.L}\text{ cm}$ long with a vertical field of $${p.E}\text{ N/C}$.`,
    num(() => 'How long does it spend between the plates?', 's', p => p.L / 100 / (p.v * 1e7), () => ['The horizontal speed does not change.'], p => T`$t = L/v = ${sci(p.L / 100 / (p.v * 1e7))}\text{ s}$`),
    num(() => 'How far is it deflected when it leaves?', 'mm', fall, () => [T`$a = eE/m_e$`, T`$y = \tfrac12at^2$`], p => T`$y = ${sci(fall(p))}\text{ mm}$`),
    { type: 'graph_mcq', prompt: () => 'Which graph shows its path between the plates?', hints: () => ['Constant sideways acceleration, constant forward speed.'], explain: () => T`$y \propto x^2$, a parabola.`,
      axes: p => ({ xLabel: 'x (cm)', yLabel: 'deflection (mm)', xRange: [0, p.L], yRange: [0, dec(1.2 * fall(p))] }),
      options: p => { const Y = fall(p), u = x => x / p.L; return [
        { fn: x => Y * u(x) ** 2, correct: true }, { fn: x => Y * u(x), why: 'A straight line would mean no acceleration.' },
        { fn: x => Y * Math.sqrt(u(x)), why: 'The sideways speed grows, so the path gets steeper.' }, { fn: x => x < p.L / 2 ? 0 : Y * (2 * u(x) - 1), why: 'The force acts from the moment it enters.' }]; } }));

  /* ---------- 8.4 field of a disk ---------- */
  add('unit1_lesson6', q('disk_field', 'Field of a charged disk', { n: { choices: [1, 2, 3] } },
    () => T`A thin disk of radius $R$ has uniform surface charge density $\sigma$.`,
    mcq(() => 'Which charge element builds the disk from rings of radius $r$?', () => pick([T`$dq = \sigma\,2\pi r\,dr$`], [T`$dq = \sigma\,\pi r^2\,dr$`, 'A thin ring has area circumference times width.'], [T`$dq = \sigma\,2\pi\,dr$`, 'The circumference depends on $r$.'], [T`$dq = \sigma\,dr$`, 'A surface density must multiply an area.']),
      () => ['What is the area of a thin ring?'], () => 'Ring area is circumference times width.'),
    sym(p => T`Derive the field on the axis at $x = ${p.n === 1 ? '' : p.n}R$. Type <code>sigma</code> and <code>eps0</code>.`, ['sigma', 'eps0', 'R'], (v, p) => v.sigma / (2 * v.eps0) * (1 - p.n / Math.sqrt(p.n ** 2 + 1)),
      () => [T`Integrate the ring field $dE = \dfrac{x\,dq}{4\pi\varepsilon_0(x^2+r^2)^{3/2}}$ from $0$ to $R$.`], p => T`$E = \dfrac{\sigma}{2\varepsilon_0}\left(1-\dfrac{${p.n === 1 ? '' : p.n}}{\sqrt{${p.n ** 2 + 1}}}\right)$`)));

  /* ---------- 11.1 current density ---------- */
  add('unit4_lesson1', q('current_density', 'Current density', { I: { choices: [2, 5, 8] }, A: { choices: [0.5, 2, 4] } },
    p => T`A copper wire ($\rho = 1.7\times10^{-8}\ \Omega\cdot\text{m}$) with cross-section $${p.A}\text{ mm}^2$ carries $${p.I}\text{ A}$ uniformly.`,
    num(() => 'Find the current density.', 'A/m²', p => p.I / (p.A * 1e-6), () => [T`$J = I/A$, with $A$ in $\text{m}^2$.`], p => T`$J = ${sci(p.I / (p.A * 1e-6))}\text{ A/m}^2$`),
    num(() => 'Find the electric field inside the wire.', 'V/m', p => 1.7e-8 * p.I / (p.A * 1e-6), () => [T`$E = \rho J$`], p => T`$E = ${sci(1.7e-8 * p.I / (p.A * 1e-6))}\text{ V/m}$`)));

  /* ---------- 11.4 energy from changing power ---------- */
  add('unit4_lesson3',
    q('ramp_energy', 'Power that changes', { n: { choices: [1, 2, 3] } },
      () => T`The current in a resistor $R$ rises as $I = kt$.`,
      sym(p => T`Derive the energy dissipated from $t=0$ to $t = ${p.n === 1 ? '' : p.n}\tau$. Type <code>tau</code> for $\tau$.`, ['k', 'R', 'tau'], (v, p) => v.k ** 2 * v.R * (p.n * v.tau) ** 3 / 3,
        () => [T`$E = \int I^2R\,dt$`], p => T`$E = \dfrac{k^2R(${p.n}\tau)^3}{3}$`)),
    { ...q('power_area', 'Energy from a power graph', { P: { choices: [20, 40, 60] }, t: { choices: [4, 6, 10] } },
      () => 'The graph shows the power delivered to a device.',
      num(p => T`How much energy is delivered in $${p.t}\text{ s}$?`, 'J', p => p.P * p.t * 3 / 4, () => ['Energy is the area under the graph.'], p => T`A triangle plus a rectangle gives $${p.P * p.t * 3 / 4}\text{ J}$.`)),
      graph: p => ({ xLabel: 't (s)', yLabel: 'P (W)', xRange: [0, p.t], yRange: [0, 1.25 * p.P], fn: t => t < p.t / 2 ? p.P * t / (p.t / 2) : p.P, points: [[p.t / 2, p.P], [p.t, p.P]] }) });

  /* ---------- 13.1 flux at a tilt ---------- */
  const flux = p => p.B * p.A * 1e-4 * Math.cos((p.ref === 'normal' ? p.th : 90 - p.th) * Math.PI / 180) * 1000;
  add('unit6_lesson1', q('tilted_flux', 'Magnetic flux at an angle', { B: { choices: [0.2, 0.5, 0.8] }, A: { choices: [50, 100, 200] }, th: { choices: [30, 60] }, ref: { choices: ['normal', 'plane'] }, t: { choices: [0.1, 0.2] } },
    p => T`A $${p.B}\text{ T}$ field passes through a loop of area $${p.A}\text{ cm}^2$. The field makes $${p.th}^\circ$ with the loop's <b>${p.ref}</b>.`,
    num(() => 'Find the magnetic flux.', 'mWb', flux, () => [T`$\Phi = BA\cos\theta$, where $\theta$ is measured from the normal.`], p => T`$\Phi = ${sci(flux(p))}\text{ mWb}$`),
    num(p => T`The loop turns until its plane is parallel to the field, taking $${p.t}\text{ s}$. Find the average emf magnitude.`, 'mV', p => flux(p) / p.t, () => ['What is the final flux?'], p => T`$\mathcal E = \Delta\Phi/\Delta t = ${sci(flux(p) / p.t)}\text{ mV}$`)));
})();
