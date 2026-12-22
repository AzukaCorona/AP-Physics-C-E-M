/* Questions that use the ranking, plotting, design and argument formats. T is String.raw. */
(() => {
  const T = String.raw;
  const q = (id, title, params, stem, ...parts) => ({ id, title, params, stem, parts });
  const add = (lesson, ...list) => QUESTIONS[lesson] = (QUESTIONS[lesson] || []).concat(list);
  const num = (prompt, unit, answer, hints, explain, tolerance) => ({ type: 'numeric', prompt, unit, answer, hints, explain, tolerance });
  const part = (type, prompt, spec, hints, explain) => ({ type, prompt: () => prompt, hints: () => hints, explain: () => explain, ...spec });
  // Small, repeatable measurement scatter.
  const noisy = (value, seed, i) => value * (1 + 0.015 * Math.sin(seed * 7 + i * 2.3));

  /* ---------- ranking ---------- */
  add('unit1_lesson2', q('rank_forces', 'Rank the forces', { n: { choices: [2, 3, 4] } },
    p => T`Four pairs of point charges are described below. Compare the force in each.`,
    part('rank', 'Rank the force magnitudes.', { items: p => [
      { text: T`$q$ and $q$, a distance $d$ apart`, value: 1 },
      { text: T`$${p.n}q$ and $${p.n}q$, a distance $${p.n}d$ apart`, value: 1 },
      { text: T`$${p.n}q$ and $q$, a distance $d$ apart`, value: p.n },
      { text: T`$q$ and $q$, a distance $${p.n}d$ apart`, value: 1 / p.n ** 2 }
    ] }, ['Write each force as a multiple of $kq^2/d^2$.'], T`Each force is a multiple of $kq^2/d^2$. Two of them are equal.`)));

  add('unit2_lesson2', q('rank_potentials', 'Rank the potentials', { n: { choices: [2, 3, 5] } },
    p => T`Compare the electric potential at point $P$ in four arrangements. Take $V=0$ far away.`,
    part('rank', 'Rank the potentials, keeping their signs.', { items: p => [
      { text: T`A charge $+q$ at distance $r$`, value: 1 },
      { text: T`A charge $+${p.n}q$ at distance $r$`, value: p.n },
      { text: T`Charges $+q$ and $-q$, each at distance $r$`, value: 0 },
      { text: T`A charge $-q$ at distance $r$`, value: -1 },
      { text: T`A charge $+${p.n}q$ at distance $${p.n}r$`, value: 1 }
    ] }, ['Potential is a scalar: add $kq/r$ with signs.'], 'Add the signed values of $kq/r$.')));

  add('unit3_lesson6', q('rank_networks', 'Rank the capacitances', { C: { choices: [2, 4, 6] } },
    p => T`Each arrangement uses identical $${p.C}\ \mu\text{F}$ capacitors.`,
    part('rank', 'Rank the equivalent capacitances.', { items: () => [
      { text: 'Two in parallel', value: 2 },
      { text: 'Two in series', value: 0.5 },
      { text: 'One alone', value: 1 },
      { text: 'Three in parallel', value: 3 },
      { text: 'A series pair, in parallel with another series pair', value: 1 }
    ] }, ['Parallel adds. Series adds reciprocals.'], 'The two series pairs in parallel give the same value as a single capacitor.')));

  /* ---------- plotting and linearizing ---------- */
  add('unit3_lesson5', q('plot_qv', 'Plot the data', { C: { choices: [2, 3, 4] }, seed: { choices: [1, 2, 3] } },
    () => 'A student charges a capacitor and records these values.',
    part('plot', 'Plot charge against voltage.', {
      axes: p => ({ xLabel: 'V (volts)', yLabel: 'Q (µC)', xRange: [0, 10], yRange: [0, 10 * p.C], snap: [1, p.C] }),
      data: p => [2, 4, 6, 8, 10].map((v, i) => [v, p.C * (v + [0, 0, [1, -1, 0][p.seed - 1], 0, 0][i])])
    }, ['Read one row at a time: the first number goes across.'], 'The points lie close to a straight line through the origin.'),
    num(() => 'Estimate the capacitance from the overall trend of your graph.', 'µF', p => p.C, () => ['Use the slope of a best-fit line, not a single unusual point.'], p => T`The slope is about $${p.C}\ \mu\text{F}$.`, 0.08)));

  const coulomb = { columns: () => ['r (m)', 'E (N/C)'], data: p => [0.2, 0.25, 0.3, 0.4, 0.5].map((r, i) => [r, Number(noisy(K * p.Q * 1e-9 / r ** 2, p.seed, i).toPrecision(3))]) };
  add('unit1_lesson5', q('linearize_field', 'Find a charge from field data', { Q: { choices: [3, 5, 8] }, seed: { choices: [1, 2, 3, 4] } },
    () => 'A student measures the field at several distances from a small charged sphere.',
    part('linearize', 'Linearize the data.', {
      ...coulomb, accept: [[2, 0]],
      x: () => [{ label: 'r (m)', f: d => d[0] }, { label: '1/r (1/m)', f: d => 1 / d[0] }, { label: '1/r² (1/m²)', f: d => 1 / d[0] ** 2 }],
      y: () => [{ label: 'E (N/C)', f: d => d[1] }]
    }, [T`$E = kQ/r^2$. What must be on the horizontal axis for a straight line?`], T`Plotting $E$ against $1/r^2$ gives a line with slope $kQ$.`),
    num(() => 'Use your slope to find the charge.', 'nC', p => p.Q, () => [T`slope $= kQ$`], p => T`$Q = \text{slope}/k \approx ${p.Q}\text{ nC}$`, 0.08)));

  add('unit3_lesson3', q('linearize_capacitor', 'Measuring the permittivity', { A: { choices: [200, 300, 400] }, seed: { choices: [1, 2, 3, 4] } },
    p => T`A student varies the separation of parallel plates of area $${p.A}\text{ cm}^2$ and measures the capacitance.`,
    part('linearize', 'Linearize the data.', {
      columns: () => ['d (mm)', 'C (pF)'],
      data: p => [1, 1.5, 2, 3, 4].map((d, i) => [d, Number(noisy(EPS0 * p.A * 1e-4 / (d * 1e-3) * 1e12, p.seed, i).toPrecision(3))]),
      accept: [[1, 0]],
      x: () => [{ label: 'd (mm)', f: r => r[0] }, { label: '1/d (1/mm)', f: r => 1 / r[0] }, { label: 'd² (mm²)', f: r => r[0] ** 2 }],
      y: () => [{ label: 'C (pF)', f: r => r[1] }]
    }, [T`$C = \varepsilon_0 A/d$`], T`$C$ against $1/d$ is a line with slope $\varepsilon_0 A$.`),
    num(() => T`Use your slope to find $\varepsilon_0$.`, 'pF/m', () => 8.854, p => [T`slope $= \varepsilon_0 A$, with the slope in pF·mm.`, T`Convert: $1\text{ pF}\cdot\text{mm} = 10^{-3}\text{ pF}\cdot\text{m}$.`], p => T`$\varepsilon_0 = \text{slope}/A \approx 8.85\text{ pF/m}$`, 0.08)));

  /* ---------- experimental design ---------- */
  add('unit2_lesson4', q('design_equipotential', 'Mapping a field', { V: { choices: [6, 9, 12] } },
    p => T`You want to map equipotential lines between two electrodes on conducting paper, using a $${p.V}\text{ V}$ supply.`,
    part('select', 'What do you need?', { items: () => [
      { text: 'A DC power supply connected to the electrodes', correct: true },
      { text: 'A voltmeter with one probe fixed and one movable', correct: true },
      { text: 'A ruler or grid to record probe positions', correct: true },
      { text: 'An ammeter between the two probes', correct: false, why: 'An ammeter nearly shorts the two points and disturbs the potentials.' },
      { text: 'A stopwatch', correct: false, why: 'Nothing here changes with time.' }
    ] }, ['You are measuring potential at positions.'], 'Apply a potential difference, measure potential, and record positions.'),
    part('order', 'Put the procedure in order.', { items: () => [
      'Connect the power supply to the two electrodes',
      'Fix one voltmeter probe on the negative electrode',
      'Move the other probe until the meter shows a chosen value, and mark that spot',
      'Find and mark more spots with the same reading, then join them',
      'Draw field lines perpendicular to the equipotential lines'
    ] }, ['Set up before measuring, and measure before drawing.'], 'Field lines come last, drawn at right angles to the equipotentials.')));

  const circuit = () => `<svg class="graph" viewBox="0 0 360 200" role="img" aria-label="A battery and resistor in a loop. Spot A is a gap in the loop wire. Spot B is a branch across the resistor. Spot C is a branch across a length of plain wire.">
    <g stroke="#3b3e45" stroke-width="2" fill="none">
      <path d="M40 90V40H120M180 40H320V85M320 135V170H40V110"/><path d="M25 90H55M32 110H48"/><path d="M320 85l-9 6 18 10-18 10 18 10-9 14"/>
      <path stroke-dasharray="5 4" d="M320 75H250V145H320M110 170V125H190V170"/></g>
    <circle cx="120" cy="40" r="3"/><circle cx="180" cy="40" r="3"/>
    <text x="140" y="32">A</text><text x="232" y="115">B</text><text x="145" y="118">C</text><text x="335" y="115">R</text><text x="8" y="140">battery</text></svg>`;
  add('unit3_lesson6', q('design_meters', 'Placing meters', { V: { choices: [3, 6, 9] } },
    p => T`A $${p.V}\text{ V}$ battery charges or drives a circuit element $R$. Spot A is a gap in the loop. Spots B and C are side branches.`,
    part('match', 'Where does each item go?', {
      figure: circuit, choices: () => ['Spot A (in the loop)', 'Spot B (across R)', 'Spot C (across plain wire)'],
      rows: () => [
        { label: 'Ammeter measuring the current through R', answer: 0, why: 'An ammeter goes in series, so the same current passes through it.' },
        { label: 'Voltmeter measuring the potential difference across R', answer: 1, why: 'A voltmeter goes in parallel with the element it measures.' }
      ]
    }, ['One meter is in series and the other in parallel.'], 'Ammeter in series at A. Voltmeter in parallel at B.')));

  add('unit3_lesson8', q('design_dielectric', 'Designing an experiment', { m: { choices: ['glass', 'acrylic', 'paper'] } },
    p => `You want to find the dielectric constant of a sheet of ${p.m}. You have two large metal plates, a capacitance meter, a ruler and several identical sheets.`,
    part('order', 'Put the procedure in order.', { items: () => [
      'Stack a chosen number of sheets between the plates and record the capacitance',
      'Measure the thickness of that stack',
      'Remove the sheets and hold the plates at the same separation with tiny spacers',
      'Record the capacitance with air between the plates',
      'Divide the capacitance with sheets by the capacitance with air'
    ] }, ['The air measurement needs the same separation, which you only know after the first stack.'], T`$\kappa = C/C_{air}$ at equal separation.`),
    part('written', 'Explain how you would reduce uncertainty in your value.', { checklist: () => [
      'Repeating with different numbers of sheets',
      'Plotting data and using a slope, instead of one measurement',
      'Keeping the plate separation and alignment the same for both readings',
      'Naming a source of systematic error, such as air gaps or stray capacitance'
    ] }, [], 'A strong answer reduces both random scatter and systematic error.')));

  /* ---------- graph sketching ---------- */
  const sketch = (prompt, axes, answer, hints, explain) => ({ type: 'sketch', prompt: () => prompt, axes, answer, hints: () => hints, explain: () => explain });
  const levels = (...list) => list.map(([v, label]) => ({ v, label }));
  const radial = (letter, y, name) => ({ xLabel: 'distance from center, r', yLabel: y, xTicks: ['0', letter, '2' + letter, '3' + letter],
    levels: levels([0, '0'], [1 / 9, name + '/9'], [1 / 4, name + '/4'], [1, name]) });
  const FLAT = 0, FALLS = 1;

  add('unit1_lesson10', q('sketch_conductor', 'Sketch: conducting sphere', { R: { choices: ['R', 'a', 'b'] } },
    p => T`A solid conducting sphere of radius $${p.R}$ carries positive charge. $E_0$ is the field just outside its surface.`,
    sketch('Sketch $E$ against $r$.', p => radial(p.R, 'E', 'E₀'), () => [[0, 0, FLAT], [3, 2, FALLS], [2, 1, FALLS]],
      ['What is the field inside a conductor?', 'Outside, $E \\propto 1/r^2$.'], 'Zero inside, a jump to $E_0$ at the surface, then $1/r^2$.')));

  add('unit1_lesson9', q('sketch_insulator', 'Sketch: insulating sphere', { R: { choices: ['R', 'a', 'b'] } },
    p => T`An insulating sphere of radius $${p.R}$ has uniform positive charge density. $E_0$ is the field at its surface.`,
    sketch('Sketch $E$ against $r$.', p => radial(p.R, 'E', 'E₀'), () => [[0, 3, 0], [3, 2, FALLS], [2, 1, FALLS]],
      ['Inside, how does the enclosed charge grow with $r$?'], 'Linear inside, then $1/r^2$ outside, with no jump.')));

  add('unit2_lesson3', q('sketch_potential', 'Sketch: potential of a sphere', { R: { choices: ['R', 'a', 'b'] } },
    p => T`A conducting sphere of radius $${p.R}$ is at potential $V_0$, with $V=0$ far away.`,
    sketch('Sketch $V$ against $r$.', p => ({ ...radial(p.R, 'V', 'V₀'), levels: levels([0, '0'], [1 / 3, 'V₀/3'], [1 / 2, 'V₀/2'], [1, 'V₀']) }),
      () => [[3, 3, FLAT], [3, 2, FALLS], [2, 1, FALLS]],
      ['No field inside means no change in potential.', 'Outside, $V \\propto 1/r$.'], 'Constant inside, continuous at the surface, then $1/r$.')));

  add('unit2_lesson3', { ...q('sketch_field', 'Sketch: field from potential', { h: { choices: [20, 40, 60, 80] } },
    () => 'The graph shows potential along the $x$-axis.',
    sketch('Sketch $E_x$ against $x$.', p => ({ xLabel: 'x (m)', yLabel: 'Ex (V/m)', xTicks: ['0', '1', '2', '3', '4'],
      levels: levels([-p.h, String(-p.h)], [-p.h / 2, String(-p.h / 2)], [0, '0'], [p.h / 2, '+' + p.h / 2], [p.h, '+' + p.h]) }),
      () => [[0, 0, FLAT], [2, 2, FLAT], [3, 3, FLAT], [3, 3, FLAT]],
      ['$E_x$ is the negative of the slope.'], 'Each straight part of $V$ gives a constant field.')),
    graph: p => ({ xLabel: 'x (m)', yLabel: 'V (volts)', xRange: [0, 4], yRange: [0, 1.25 * p.h], fn: x => x < 1 ? p.h * x : x < 2 ? p.h : p.h - p.h / 2 * (x - 2) }) });

  add('unit3_lesson3', q('sketch_capacitance', 'Sketch: capacitance and separation', { d: { choices: ['d', 's', 'g'] } },
    p => T`A parallel plate capacitor has capacitance $C_0$ at separation $${p.d}$.`,
    sketch('Sketch $C$ as the separation increases.', p => ({ xLabel: 'separation', yLabel: 'C', xTicks: [p.d, '2' + p.d, '3' + p.d],
      levels: levels([0, '0'], [1 / 3, 'C₀/3'], [1 / 2, 'C₀/2'], [1, 'C₀']) }), () => [[3, 2, FALLS], [2, 1, FALLS]],
      ['$C \\propto 1/d$'], 'The capacitance is inversely proportional to the separation.')));

  /* ---------- claim, evidence, reasoning ---------- */
  add('unit1_lesson8', q('argue_flux', 'Argue: a bigger surface', { n: { choices: [2, 3, 4] } },
    p => T`A point charge is at the center of a spherical surface. The radius of the surface is multiplied by $${p.n}$.`,
    part('cer', 'What happens to the flux through the surface? Build an argument.', { groups: p => [
      ['The flux stays the same', T`The flux is multiplied by $${p.n * p.n}$`, T`The flux is divided by $${p.n * p.n}$`],
      [T`The field at the surface falls by $${p.n * p.n}$ while the area grows by $${p.n * p.n}$`, 'The area of the surface grows', 'The field at the surface becomes weaker'],
      [T`Flux depends only on the enclosed charge, which has not changed`, 'A larger surface always catches more field lines', 'Flux is proportional to field strength alone']
    ] }, ['Consider both the field and the area.'], 'The two changes cancel, as Gauss\'s law requires.'),
    part('written', 'Would your answer change if the charge were moved off center, still inside? Justify it.', { checklist: () => [
      'The total flux is unchanged',
      'The enclosed charge is the same',
      'The field is no longer uniform over the surface, but the integral is unchanged'
    ] }, [], T`The net flux is still $q/\varepsilon_0$.`)));

  add('unit3_lesson8', q('argue_dielectric', 'Argue: stored energy', { k: { choices: [2, 3, 4] } },
    p => T`A charged capacitor is disconnected from its battery. A slab with $\kappa=${p.k}$ is then slid between the plates.`,
    part('cer', 'What happens to the stored energy? Build an argument.', { groups: p => [
      ['The stored energy decreases', 'The stored energy increases', 'The stored energy stays the same'],
      [T`The charge is fixed and the capacitance is multiplied by $${p.k}$`, T`The voltage is fixed and the capacitance is multiplied by $${p.k}$`, T`Both charge and voltage are multiplied by $${p.k}$`],
      [T`$U = Q^2/2C$, and the field does positive work pulling the slab in`, T`$U = \tfrac12 CV^2$, so more capacitance means more energy`, 'An insulator cannot change the energy']
    ] }, ['What is held fixed once the battery is removed?'], T`With $Q$ fixed, $U=Q^2/2C$ falls.`)));
})();
