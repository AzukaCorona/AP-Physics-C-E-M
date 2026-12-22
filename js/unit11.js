/* Unit 11 (Electric Circuits): lesson notes and questions. T is String.raw. */
(() => {
  const T = String.raw;
  const E0 = 1.602e-19;
  const dec = x => Number(x.toPrecision(3));
  const noisy = (v, seed, i) => v * (1 + 0.012 * Math.sin(seed * 7 + i * 2.3));

  const num = (prompt, unit, answer, hints, explain, tolerance) => ({ type: 'numeric', prompt, unit, answer, hints, explain, tolerance });
  const sym = (prompt, vars, answer, hints, explain) => ({ type: 'symbolic', prompt, vars, answer, hints, explain });
  const mcq = (prompt, options, hints, explain) => ({ type: 'mcq', prompt, options, hints, explain });
  const graphs = (prompt, axes, options, hints, explain) => ({ type: 'graph_mcq', prompt, axes, options, hints, explain });
  const part = (type, prompt, spec, hints, explain) => ({ type, prompt: () => prompt, hints: () => hints, explain: () => explain, ...spec });
  const q = (id, title, params, stem, ...parts) => ({ id, title, params, stem, parts });
  const add = (lesson, ...list) => QUESTIONS['unit4_lesson' + lesson] = list;
  const pick = (...list) => list.map(([text, why], i) => i === 0 ? { text, correct: true } : { text, why });
  const levels = (...list) => list.map(([v, label]) => ({ v, label }));

  /* ---------- circuit drawings ---------- */
  const draw = (alt, wires, labels) => `<svg class="graph" viewBox="0 0 360 200" role="img" aria-label="${alt}"><path d="${wires}" stroke="#3b3e45" stroke-width="2" fill="none"/>${labels.map(([x, y, t]) => `<text x="${x}" y="${y}">${t}</text>`).join('')}</svg>`;
  const box = (x, y, vertical) => vertical ? `M${x - 9} ${y - 22}h18v44h-18z` : `M${x - 22} ${y - 9}h44v18h-44z`;
  const cell = (x, y) => `M${x - 14} ${y - 5}h28M${x - 7} ${y + 5}h14`;
  // Battery, R1 in series, then R2 and R3 side by side.
  const seriesParallel = () => draw('A battery in series with R1, followed by R2 and R3 in parallel.',
    `M40 95V40H98M142 40H320M320 40V78M320 122V170H40V105M220 40V78M220 122V170 ${box(120, 40)} ${box(220, 100, true)} ${box(320, 100, true)} ${cell(40, 100)}`,
    [[112, 24, 'R1'], [192, 104, 'R2'], [334, 104, 'R3'], [6, 130, 'ε']]);
  const twoLoop = () => draw('Two loops sharing a middle branch. The left branch has battery E1 and R1, the middle has R2, and the right has battery E2 and R3.',
    `M50 135V40H83M127 40H233M277 40H310V135M50 145V170H310V145M180 40V78M180 122V170 ${box(105, 40)} ${box(255, 40)} ${box(180, 100, true)} ${cell(50, 140)} ${cell(310, 140)}`,
    [[97, 24, 'R1'], [247, 24, 'R3'], [195, 104, 'R2'], [8, 145, 'ε1'], [328, 145, 'ε2'], [60, 62, 'I1 →'], [268, 62, '← I3'], [150, 66, 'I2 ↓']]);
  const bulbs = () => draw('A battery in series with bulb A, followed by bulbs B and C in parallel.',
    `M40 95V40H104M136 40H320M320 40V84M320 116V170H40V105M220 40V84M220 116V170 ${cell(40, 100)} M104 40a16 16 0 1 0 32 0a16 16 0 1 0-32 0 M204 100a16 16 0 1 0 32 0a16 16 0 1 0-32 0 M304 100a16 16 0 1 0 32 0a16 16 0 1 0-32 0`,
    [[115, 45, 'A'], [215, 105, 'B'], [315, 105, 'C']]);
  const meterSpots = () => draw('A battery loop. Spot A is a gap in the loop, spot B is the load position, and spot C is a branch across the battery.',
    `M40 95V40H120M180 40H320V78M320 122V170H40V105M40 70H130V85M130 115V130H40 ${cell(40, 100)}`,
    [[145, 45, 'A'], [325, 105, 'B'], [125, 105, 'C'], [6, 150, 'ε, r']]);

  /* ---------- 11.1 Current and drift ---------- */
  add(1,
    q('drift_speed', 'Drift speed', { I: { min: 1, max: 9, decimals: 1 }, A: { choices: [0.5, 1, 2.5, 4] } },
      p => T`A copper wire of cross-section $${p.A}\text{ mm}^2$ carries $${p.I}\text{ A}$. Copper has $n = 8.5\times10^{28}$ free electrons per $\text{m}^3$.`,
      num(() => 'Find the drift speed.', 'm/s', p => p.I / (8.5e28 * E0 * p.A * 1e-6), () => [T`$I = nqv_dA$`, T`$1\text{ mm}^2 = 10^{-6}\text{ m}^2$`], p => T`$v_d = I/(neA) = ${sci(p.I / (8.5e28 * E0 * p.A * 1e-6))}\text{ m/s}$`)),
    q('current_from_q', 'Current from charge', { n: { choices: [1, 2, 3] } },
      () => T`The charge that has passed a point is $q(t) = at^2 + bt$.`,
      sym(p => T`Derive the current at $t = ${p.n === 1 ? '' : p.n}\tau$. Type <code>tau</code> for $\tau$.`, ['a', 'b', 'tau'], (v, p) => 2 * v.a * p.n * v.tau + v.b,
        () => [T`$I = dq/dt$`], p => T`$I = 2at + b = ${2 * p.n}a\tau + b$`)),
    q('charge_area', 'Charge from a current graph', { I: { choices: [2, 3, 4, 6] }, t: { choices: [4, 6, 8] } },
      () => 'The current in a wire rises steadily, as shown.',
      num(p => T`How much charge passes in the first $${p.t}\text{ s}$?`, 'C', p => p.I * p.t / 2, () => ['Charge is the area under a current graph.'], p => T`$Q = \tfrac12(${p.t})(${p.I}) = ${p.I * p.t / 2}\text{ C}$`),
      num(() => 'How many electrons is that?', 'electrons', p => p.I * p.t / 2 / E0, () => [T`$N = Q/e$`], p => T`$N = ${sci(p.I * p.t / 2 / E0)}$`)),
    q('drift_diameter', 'A thicker wire', { n: { choices: [2, 3, 4] } },
      p => T`Two copper wires carry the same current. Wire 2 has $${p.n}$ times the diameter of wire 1.`,
      mcq(() => 'What is the drift speed in wire 2 compared with wire 1?', p => pick(
        [T`$\frac{1}{${p.n * p.n}}$ as large`], [T`$\frac{1}{${p.n}}$ as large`, 'Area goes as diameter squared.'], [`$${p.n}$ times as large`, 'A wider wire needs slower drift.'], ['The same', 'The same current is spread over a larger area.']
      ), () => [T`$v_d = I/(neA)$`], p => T`Area is multiplied by $${p.n * p.n}$, so $v_d$ is divided by it.`)));
  QUESTIONS.unit4_lesson1[2].graph = p => ({ xLabel: 't (s)', yLabel: 'I (A)', xRange: [0, p.t], yRange: [0, p.I], fn: t => p.I * t / p.t, points: [[p.t, p.I]] });

  /* ---------- 11.2 Resistance ---------- */
  add(2,
    q('wire_resistance', 'Resistance of a wire', { L: { choices: [2, 5, 10, 25] }, A: { choices: [0.5, 1, 2] } },
      p => T`A copper wire ($\rho = 1.7\times10^{-8}\ \Omega\cdot\text{m}$) is $${p.L}\text{ m}$ long with area $${p.A}\text{ mm}^2$.`,
      num(() => 'Find its resistance.', 'Ω', p => 1.7e-8 * p.L / (p.A * 1e-6), () => [T`$R = \rho L/A$`], p => T`$R = ${sci(1.7e-8 * p.L / (p.A * 1e-6))}\ \Omega$`)),
    q('stretched_wire', 'A stretched wire', { n: { choices: [2, 3, 4] } },
      p => T`A wire of resistance $R$ is stretched to $${p.n}$ times its length. Its volume stays the same.`,
      mcq(() => 'What is its new resistance?', p => pick(
        [`$${p.n * p.n}R$`], [`$${p.n}R$`, 'The area shrinks as well.'], ['$R$', 'Longer and thinner both raise resistance.'], [T`$R/${p.n}$`, 'Stretching raises resistance.']
      ), () => ['What happens to the area when length grows at fixed volume?'], p => T`$L \to ${p.n}L$ and $A \to A/${p.n}$.`)),
    q('rank_wires', 'Rank the wires', { m: { choices: ['copper', 'aluminum', 'nichrome'] } },
      p => T`All four wires are ${p.m}.`,
      part('rank', 'Rank their resistances.', { items: () => [
        { text: 'Length $L$, diameter $d$', value: 1 }, { text: 'Length $2L$, diameter $d$', value: 2 },
        { text: 'Length $L$, diameter $2d$', value: 0.25 }, { text: 'Length $4L$, diameter $2d$', value: 1 }
      ] }, [T`$R \propto L/d^2$`], 'Compare $L/d^2$ for each.')),
    q('ohmic_graph', 'An ohmic resistor', { R: { choices: [2, 4, 5] } },
      p => T`A resistor obeys Ohm's law with $R = ${p.R}\ \Omega$.`,
      graphs(() => 'Which graph shows current against voltage?',
        () => ({ xLabel: 'V (volts)', yLabel: 'I (A)', xRange: [0, 10], yRange: [0, 6] }),
        p => [
          { fn: v => v / p.R, correct: true },
          { fn: v => v * p.R / 4, why: 'The slope of I against V is $1/R$, not $R$.' },
          { fn: v => 10 / p.R * Math.sqrt(v / 10), why: 'That is not ohmic. The ratio V/I changes.' },
          { fn: () => 10 / p.R, why: 'Current must change with voltage.' }
        ], () => [T`$I = V/R$`], p => T`A line through the origin with slope $1/${p.R}$.`)),
    q('resistivity_lab', 'Measuring resistivity', { A: { choices: [0.1, 0.2] }, rho: { choices: [1.1, 4.9] }, seed: { choices: [1, 2, 3] } },
      p => T`A student measures the resistance of different lengths of a wire with cross-section $${p.A}\text{ mm}^2$.`,
      part('linearize', 'Plot the data as a straight line and fit it.', {
        columns: () => ['L (m)', 'R (Ω)'],
        data: p => [0.5, 1, 1.5, 2, 2.5].map((L, i) => [L, Number(noisy(p.rho * 1e-6 * L / (p.A * 1e-6), p.seed, i).toPrecision(3))]),
        accept: [[0, 0]],
        x: () => [{ label: 'L (m)', f: r => r[0] }, { label: '1/L (1/m)', f: r => 1 / r[0] }, { label: 'L² (m²)', f: r => r[0] ** 2 }],
        y: () => [{ label: 'R (Ω)', f: r => r[1] }]
      }, [T`$R = \rho L/A$`], T`$R$ against $L$ has slope $\rho/A$.`),
      num(() => 'Use your slope to find the resistivity.', 'µΩ·m', p => p.rho, () => [T`$\rho = \text{slope}\times A$`, T`$1\ \mu\Omega\cdot\text{m} = 1\ \Omega\cdot\text{mm}^2/\text{m}$`], p => T`$\rho \approx ${p.rho}\ \mu\Omega\cdot\text{m}$`, 0.08)));

  /* ---------- 11.3 Power ---------- */
  add(3,
    q('heater', 'A heater', { V: { choices: [12, 120, 240] }, R: { choices: [8, 16, 24, 48] }, t: { choices: [2, 5, 10] } },
      p => T`A $${p.R}\ \Omega$ heating element runs on $${p.V}\text{ V}$.`,
      num(() => 'Find the power dissipated.', 'W', p => p.V ** 2 / p.R, () => [T`$P = V^2/R$`], p => T`$P = ${sci(p.V ** 2 / p.R)}\text{ W}$`),
      num(p => T`How much energy does it use in $${p.t}$ minutes?`, 'J', p => p.V ** 2 / p.R * p.t * 60, () => [T`$E = Pt$, with $t$ in seconds.`], p => T`$E = ${sci(p.V ** 2 / p.R * p.t * 60)}\text{ J}$`)),
    q('rank_bulbs', 'Which is brightest?', { V: { choices: [6, 9, 12] } },
      p => `Three identical bulbs are connected to a ${p.V} V battery as shown.${bulbs()}`,
      part('rank', 'Rank the bulbs by brightness.', { items: () => [{ text: 'Bulb A', value: 2 }, { text: 'Bulb B', value: 1 }, { text: 'Bulb C', value: 1 }] },
        ['How does the current from A divide?'], 'A carries all the current. B and C each carry half.')),
    q('rated_bulbs', 'Two bulbs in series', { a: { choices: [40, 60] }, b: { choices: [100, 150] } },
      p => T`A $${p.a}\text{ W}$ bulb and a $${p.b}\text{ W}$ bulb, both rated for $120\text{ V}$, are connected in <b>series</b> across $120\text{ V}$. Treat their resistances as constant.`,
      part('cer', 'Which bulb is brighter? Build an argument.', { groups: p => [
        [T`The $${p.a}\text{ W}$ bulb`, T`The $${p.b}\text{ W}$ bulb`, 'They are equally bright'],
        [T`The $${p.a}\text{ W}$ bulb has the larger resistance, and both carry the same current`, T`The $${p.b}\text{ W}$ bulb has the larger power rating`, 'Both bulbs have the same voltage across them'],
        [T`With equal current, $P = I^2R$ is larger for the larger resistance`, T`Power ratings hold in any circuit`, T`$P = V^2/R$ with equal $V$ for both`]
      ] }, [T`Find each resistance from $R = V^2/P$.`], T`In series the current is shared, so the larger $R$ dissipates more.`)),
    q('load_power', 'Power to a load', { n: { choices: [2, 3, 4] } },
      p => T`A battery with emf $\varepsilon$ and internal resistance $r$ drives a load $R = ${p.n}r$.`,
      sym(() => T`Derive the power delivered to the load. Type <code>emf</code> for $\varepsilon$.`, ['emf', 'r'], (v, p) => p.n * v.emf ** 2 / ((p.n + 1) ** 2 * v.r),
        () => [T`$I = \varepsilon/(R+r)$`, T`$P = I^2R$`], p => T`$P = \dfrac{${p.n}\varepsilon^2}{${(p.n + 1) ** 2}r}$`)),
    q('power_curve', 'Power against load', { r: { choices: [2, 4] }, e: { choices: [12, 24] } },
      p => T`A $${p.e}\text{ V}$ battery has internal resistance $${p.r}\ \Omega$. The load resistance $R$ is varied.`,
      graphs(() => 'Which graph shows the power delivered to the load?',
        p => ({ xLabel: 'R (Ω)', yLabel: 'P (W)', xRange: [0, 6 * p.r], yRange: [0, 1.3 * p.e ** 2 / (4 * p.r)] }),
        p => {
          const top = p.e ** 2 / (4 * p.r);
          return [
            { fn: R => p.e ** 2 * R / (R + p.r) ** 2, correct: true },
            { fn: R => top * 4 * p.r / (R + p.r), why: 'With no load resistance, no power reaches the load.' },
            { fn: R => top * R / (R + p.r), why: 'Power does not keep rising. The current falls as R grows.' },
            { fn: R => top * R / (3 * p.r), why: 'Power is not proportional to R.' }
          ];
        }, () => ['What is the power when R is zero, and when it is very large?'], () => 'It starts at zero, peaks at $R = r$, then falls.')));

  /* ---------- 11.4 Terminal voltage ---------- */
  add(4,
    q('terminal', 'Terminal voltage', { e: { choices: [6, 9, 12] }, r: { choices: [0.5, 1, 2] }, R: { choices: [4, 8, 10] } },
      p => T`A battery with $\varepsilon = ${p.e}\text{ V}$ and $r = ${p.r}\ \Omega$ drives a $${p.R}\ \Omega$ resistor.`,
      num(() => 'Find the current.', 'A', p => p.e / (p.R + p.r), () => [T`$I = \varepsilon/(R+r)$`], p => T`$I = ${sci(p.e / (p.R + p.r))}\text{ A}$`),
      num(() => 'Find the terminal voltage.', 'V', p => p.e * p.R / (p.R + p.r), () => [T`$V = \varepsilon - Ir$`], p => T`$V = ${sci(p.e * p.R / (p.R + p.r))}\text{ V}$`)),
    q('emf_plot', 'Finding emf from data', { e: { choices: [6, 9, 12] }, r: { choices: [1, 2] } },
      () => 'A student varies the load on a battery and records current and terminal voltage.',
      part('plot', 'Plot terminal voltage against current.', {
        axes: () => ({ xLabel: 'I (A)', yLabel: 'V (volts)', xRange: [0, 3], yRange: [0, 14], snap: [0.5, 1] }),
        data: p => [0.5, 1, 1.5, 2].map(I => [I, p.e - p.r * I])
      }, ['Current goes across and voltage goes up.'], 'The points fall on a straight line.'),
      num(() => 'Extend the trend to find the emf.', 'V', p => p.e, () => ['What is V when the current is zero?'], p => T`The intercept is $${p.e}\text{ V}$.`),
      num(() => 'Find the internal resistance.', 'Ω', p => p.r, () => [T`$V = \varepsilon - Ir$. Use the slope.`], p => T`The slope is $-${p.r}$, so $r = ${p.r}\ \Omega$.`)),
    q('terminal_sketch', 'Sketch: terminal voltage', { e: { choices: ['ε', 'E'] } },
      p => `A battery has emf ${p.e} and internal resistance r. Its short-circuit current is I₀.`,
      part('sketch', 'Sketch terminal voltage against current.', {
        axes: p => ({ xLabel: 'current', yLabel: 'V', xTicks: ['0', 'I₀/2', 'I₀'], levels: levels([0, '0'], [0.25, p.e + '/4'], [0.5, p.e + '/2'], [1, p.e]) }),
        answer: () => [[3, 2, 0], [2, 0, 0]]
      }, [T`$V = \varepsilon - Ir$`], 'A straight line from the emf at zero current down to zero at the short-circuit current.')),
    q('build_emf_circuit', 'Build the circuit', { kind: { choices: ['cell', 'battery pack', 'power source'] } },
      p => `You want to measure the emf and internal resistance of a ${p.kind}.${meterSpots()}`,
      part('match', 'Draw the circuit by choosing what goes in each spot.', {
        choices: () => ['Ammeter', 'Voltmeter', 'Variable resistor'],
        rows: () => [
          { label: 'Spot A (in the loop)', answer: 0, why: 'Only the ammeter belongs in series with the current.' },
          { label: 'Spot B (the load)', answer: 2, why: 'You need to change the current, using the load.' },
          { label: 'Spot C (across the source)', answer: 1, why: 'Terminal voltage is measured in parallel.' }
        ]
      }, ['You need to vary current, measure it, and measure terminal voltage.'], 'Ammeter in series, variable resistor as the load, voltmeter across the source.'),
      part('written', 'Explain how you would use this circuit to find both values accurately.', { checklist: () => [
        'Changing the load to get several current and voltage pairs',
        'Plotting V against I and fitting a line',
        'Reading emf from the intercept and r from the slope',
        'Limiting heating or battery drain, for example by opening the circuit between readings'
      ] }, [], 'Use many readings and a best-fit line.')),
    q('add_parallel', 'Adding a second load', { n: { choices: [2, 3] } },
      p => `A battery with internal resistance lights one bulb. ${p.n - 1} more identical bulb${p.n > 2 ? 's are' : ' is'} added in parallel.`,
      part('cer', 'What happens to the first bulb? Build an argument.', { groups: () => [
        ['It gets dimmer', 'It gets brighter', 'It stays the same'],
        ['The total current rises, so more voltage drops across the internal resistance', 'The total current stays the same and is shared', 'Parallel bulbs always have the full emf'],
        ['A lower terminal voltage means less power in the first bulb', 'More bulbs mean more total power, so each gets more', 'Parallel branches never affect each other']
      ] }, ['What happens to the total resistance?'], 'Lower total resistance draws more current and lowers the terminal voltage.')));

  /* ---------- 11.5 Steady-state practice ---------- */
  const req = p => p.a + p.b * p.c / (p.b + p.c);
  add(5,
    q('series_parallel', 'A series and parallel circuit', { e: { choices: [12, 18, 24] }, a: { choices: [2, 4] }, b: { choices: [3, 6] }, c: { choices: [6, 12] } },
      p => T`Here $\varepsilon = ${p.e}\text{ V}$, $R_1 = ${p.a}\ \Omega$, $R_2 = ${p.b}\ \Omega$ and $R_3 = ${p.c}\ \Omega$.` + seriesParallel(),
      num(() => 'Find the equivalent resistance.', 'Ω', req, () => ['Combine the parallel pair first.'], p => T`$R_{eq} = ${sci(req(p))}\ \Omega$`),
      num(() => 'Find the current from the battery.', 'A', p => p.e / req(p), () => [T`$I = \varepsilon/R_{eq}$`], p => T`$I = ${sci(p.e / req(p))}\text{ A}$`),
      num(() => 'Find the current through $R_2$.', 'A', p => p.e / req(p) * p.c / (p.b + p.c), () => ['First find the voltage across the parallel pair.'], p => T`$I_2 = I\,\dfrac{R_3}{R_2+R_3} = ${sci(p.e / req(p) * p.c / (p.b + p.c))}\text{ A}$`)),
    q('req_symbolic', 'Equivalent resistance', { n: { choices: [2, 3, 4] } },
      p => T`A resistor $R$ is in series with a parallel pair, $R$ and $${p.n}R$.`,
      sym(() => 'Derive the equivalent resistance.', ['R'], (v, p) => v.R * (1 + p.n / (p.n + 1)), () => [T`Parallel pair: $R_aR_b/(R_a+R_b)$`], p => T`$R_{eq} = R + \dfrac{${p.n}R}{${p.n + 1}} = \dfrac{${2 * p.n + 1}R}{${p.n + 1}}$`)),
    q('remove_bulb', 'A bulb burns out', { x: { choices: ['B', 'C'] } },
      p => `The three bulbs are identical and the battery is ideal. Bulb ${p.x} burns out, leaving a gap.${bulbs()}`,
      mcq(() => 'What happens to bulb A?', () => pick(['It gets dimmer'], ['It gets brighter', 'The total resistance rises.'], ['It stays the same', 'A is in series with the branch that changed.'], ['It goes out', 'Current still has a path through the other bulb.']),
        () => ['What happens to the total resistance?'], () => 'Resistance rises, so the current through A falls.'),
      mcq(p => `What happens to the remaining bulb in the parallel pair?`, () => pick(['It gets brighter'], ['It gets dimmer', 'Less voltage is used up by A now.'], ['It stays the same', 'The voltage across it changes.']),
        () => ['A has less voltage across it than before.'], () => T`Its voltage rises from $\varepsilon/3$ to $\varepsilon/2$.`)),
    q('divider', 'A voltage divider', { V: { choices: [9, 12, 15] }, a: { choices: [1, 2, 3] }, b: { choices: [4, 5, 7] } },
      p => T`A $${p.V}\text{ V}$ source drives $${p.a}\text{ k}\Omega$ and $${p.b}\text{ k}\Omega$ in series.`,
      num(p => T`Find the voltage across the $${p.b}\text{ k}\Omega$ resistor.`, 'V', p => p.V * p.b / (p.a + p.b), () => ['Voltage divides in proportion to resistance.'], p => T`$V_b = V\dfrac{${p.b}}{${p.a + p.b}} = ${sci(p.V * p.b / (p.a + p.b))}\text{ V}$`)));

  /* ---------- 11.6 Kirchhoff's rules ---------- */
  const node = p => (p.a / p.R1 + p.b / p.R3) / (1 / p.R1 + 1 / p.R2 + 1 / p.R3);
  const loopParams = { a: { choices: [12, 15, 18] }, b: { choices: [6, 9] }, R1: { choices: [2, 3, 4] }, R2: { choices: [4, 6] }, R3: { choices: [2, 6] } };
  const loopStem = p => T`Here $\varepsilon_1 = ${p.a}\text{ V}$, $\varepsilon_2 = ${p.b}\text{ V}$, $R_1 = ${p.R1}\ \Omega$, $R_2 = ${p.R2}\ \Omega$ and $R_3 = ${p.R3}\ \Omega$.` + twoLoop();
  add(6,
    q('rule_basis', 'Why the rules hold', { r: { choices: ['junction', 'loop'] } },
      p => `Consider Kirchhoff's ${p.r} rule.`,
      mcq(() => 'Which conservation law is it based on?', p => {
        const right = p.r === 'junction' ? 0 : 1;
        return ['Charge', 'Energy', 'Momentum', 'Current density'].map((text, i) => i === right ? { text: 'Conservation of ' + text.toLowerCase(), correct: true } : { text: 'Conservation of ' + text.toLowerCase(), why: 'Think about what is counted at a junction, or gained and lost around a loop.' });
      }, () => ['A volt is a joule per coulomb.'], () => 'The junction rule conserves charge. The loop rule conserves energy.')),
    q('opposing_batteries', 'Opposing batteries', { a: { choices: [12, 15, 18] }, b: { choices: [3, 6, 9] }, R1: { choices: [2, 3, 5] }, R2: { choices: [4, 7] } },
      p => T`A single loop holds batteries of $${p.a}\text{ V}$ and $${p.b}\text{ V}$ that push in opposite directions, plus resistors of $${p.R1}\ \Omega$ and $${p.R2}\ \Omega$.`,
      num(() => 'Find the current.', 'A', p => (p.a - p.b) / (p.R1 + p.R2), () => ['The emfs subtract.'], p => T`$I = \dfrac{${p.a}-${p.b}}{${p.R1}+${p.R2}} = ${sci((p.a - p.b) / (p.R1 + p.R2))}\text{ A}$`)),
    q('pick_equations', 'Writing the equations', loopParams, loopStem,
      part('select', 'Which equations are correct for the current directions shown?', { items: () => [
        { text: '$I_1 + I_3 = I_2$', correct: true },
        { text: T`$\varepsilon_1 - I_1R_1 - I_2R_2 = 0$`, correct: true },
        { text: T`$\varepsilon_2 - I_3R_3 - I_2R_2 = 0$`, correct: true },
        { text: '$I_1 = I_2 + I_3$', correct: false, why: 'Both $I_1$ and $I_3$ point into the top junction.' },
        { text: T`$\varepsilon_1 - \varepsilon_2 - I_1R_1 - I_3R_3 = 0$`, correct: false, why: 'Around the outer loop you cross $R_3$ against $I_3$, so that term is positive.' }
      ] }, ['Going with the current through a resistor is a drop.'], 'One junction equation and two loop equations solve the circuit.')),
    q('two_loop', 'Solving two loops', loopParams, loopStem,
      num(() => 'Find $I_2$.', 'A', p => node(p) / p.R2, () => ['Write one junction and two loop equations.', 'Or solve for the voltage at the top junction.'], p => T`$I_2 = ${sci(node(p) / p.R2)}\text{ A}$`),
      num(() => 'Find $I_1$.', 'A', p => (p.a - node(p)) / p.R1, () => [T`$\varepsilon_1 - I_1R_1 - I_2R_2 = 0$`], p => T`$I_1 = (\varepsilon_1 - I_2R_2)/R_1 = ${sci((p.a - node(p)) / p.R1)}\text{ A}$`)));

  /* ---------- 11.7 RC circuits ---------- */
  const rcParams = { R: { choices: [2, 4, 5, 10] }, C: { choices: [100, 200, 500] } };
  add(7,
    q('rc_charge', 'Charging a capacitor', { ...rcParams, V: { choices: [6, 9, 12] }, n: { choices: [1, 2, 3] } },
      p => T`An uncharged $${p.C}\ \mu\text{F}$ capacitor charges through $${p.R}\text{ k}\Omega$ from a $${p.V}\text{ V}$ battery.`,
      num(() => 'Find the time constant.', 's', p => p.R * p.C / 1000, () => [T`$\tau = RC$`], p => T`$\tau = ${dec(p.R * p.C / 1000)}\text{ s}$`),
      num(p => T`Find the charge after $${p.n}$ time constant${p.n > 1 ? 's' : ''}.`, 'µC', p => p.C * p.V * (1 - Math.exp(-p.n)), () => [T`$q = CV(1 - e^{-t/\tau})$`], p => T`$q = ${sci(p.C * p.V * (1 - Math.exp(-p.n)))}\ \mu\text{C}$`)),
    q('rc_equation', 'The differential equation', { s: { choices: ['charging', 'discharging'] } },
      p => T`Consider a ${p.s} RC circuit, where $q$ is the charge on the capacitor.`,
      mcq(() => 'Which equation describes it?', p => {
        const charging = T`$\varepsilon - R\dfrac{dq}{dt} - \dfrac{q}{C} = 0$`, discharging = T`$R\dfrac{dq}{dt} + \dfrac{q}{C} = 0$`;
        return [
          { text: p.s === 'charging' ? charging : discharging, correct: true },
          { text: p.s === 'charging' ? discharging : charging, why: 'Check whether a battery is in the loop.' },
          { text: T`$R q + \dfrac{1}{C}\dfrac{dq}{dt} = 0$`, why: 'The resistor voltage depends on current, which is $dq/dt$.' },
          { text: T`$R\dfrac{dq}{dt} - \dfrac{q}{C} = 0$`, why: 'That gives a charge that grows without limit.' }
        ];
      }, () => ['Apply the loop rule.'], () => 'Add the voltages around the loop.')),
    q('rc_time', 'How long to discharge?', { n: { choices: [2, 4, 5, 10] } },
      p => T`A capacitor $C$ discharges through a resistor $R$.`,
      sym(p => T`Derive the time for the charge to fall to $1/${p.n}$ of its initial value. Use <code>ln()</code>.`, ['R', 'C'], (v, p) => v.R * v.C * Math.log(p.n),
        () => [T`$q = q_0e^{-t/RC}$`], p => T`$t = RC\ln ${p.n}$`)),
    q('rc_limits', 'Start and finish', { V: { choices: [6, 10, 12] }, R: { choices: [2, 4, 5] } },
      p => T`A switch connects a $${p.V}\text{ V}$ battery, a $${p.R}\ \Omega$ resistor and an uncharged capacitor in series.`,
      num(() => 'Find the current just after the switch closes.', 'A', p => p.V / p.R, () => ['An uncharged capacitor has no voltage across it.'], p => T`$I = V/R = ${sci(p.V / p.R)}\text{ A}$`),
      num(() => 'Find the current a very long time later.', 'A', () => 0, () => ['A full capacitor stops charging.'], () => 'No more charge flows, so the current is zero.')),
    q('rc_current_graph', 'Current while charging', { tau: { choices: [1, 2] }, I: { choices: [2, 4, 6] } },
      p => T`A charging RC circuit starts with $${p.I}\text{ mA}$ and has $\tau = ${p.tau}\text{ s}$.`,
      graphs(() => 'Which graph shows the current?',
        p => ({ xLabel: 't (s)', yLabel: 'I (mA)', xRange: [0, 4 * p.tau], yRange: [0, 1.2 * p.I] }),
        p => [
          { fn: t => p.I * Math.exp(-t / p.tau), correct: true },
          { fn: t => p.I * (1 - Math.exp(-t / p.tau)), why: 'That is the shape of the charge, not the current.' },
          { fn: t => Math.max(0, p.I * (1 - t / (2 * p.tau))), why: 'The current does not fall at a steady rate.' },
          { fn: () => p.I, why: 'The capacitor voltage grows and opposes the current.' }
        ], () => ['What is the current at the start and the end?'], () => 'It starts at its maximum and decays exponentially.')),
    q('rc_sketch', 'Sketch: discharging', { s: { choices: ['charge', 'voltage'] } },
      p => T`A capacitor discharges with time constant $\tau$. Its initial ${p.s} is $X_0$.`,
      part('sketch', 'Sketch it against time.', {
        axes: p => ({ xLabel: 't', yLabel: p.s, xTicks: ['0', 'τ', '2τ'], levels: levels([0, '0'], [0.14, '0.14X₀'], [0.37, '0.37X₀'], [1, 'X₀']) }),
        answer: () => [[3, 2, 1], [2, 1, 1]]
      }, [T`$e^{-1} = 0.37$ and $e^{-2} = 0.14$`], 'Exponential decay falls to 37% each time constant.')),
    q('rc_lab', 'Measuring a time constant', { tau: { choices: [4, 5, 8] }, seed: { choices: [1, 2, 3] } },
      () => T`A student records the voltage on a discharging capacitor connected to a $20\text{ k}\Omega$ resistor.`,
      part('linearize', 'Linearize the data.', {
        columns: () => ['t (s)', 'V (volts)'],
        data: p => [0, 2, 4, 6, 8].map((t, i) => [t, Number(noisy(12 * Math.exp(-t / p.tau), p.seed, i).toPrecision(3))]),
        accept: [[0, 1]],
        x: () => [{ label: 't (s)', f: r => r[0] }, { label: 't² (s²)', f: r => r[0] ** 2 }],
        y: () => [{ label: 'V (volts)', f: r => r[1] }, { label: 'ln V', f: r => Math.log(r[1]) }, { label: '1/V (1/volts)', f: r => 1 / r[1] }]
      }, [T`Take the natural log of $V = V_0e^{-t/RC}$.`], T`$\ln V$ against $t$ is a line with slope $-1/RC$.`),
      num(() => 'Find the capacitance.', 'µF', p => p.tau / 20000 * 1e6, () => [T`slope $= -1/(RC)$`], p => T`$\tau \approx ${p.tau}\text{ s}$, so $C = \tau/R \approx ${p.tau * 50}\ \mu\text{F}$.`, 0.08)),
    q('rc_argue', 'Argue: a larger resistor', { n: { choices: [2, 3, 5] } },
      p => T`A capacitor is charged from a battery. The experiment is repeated with the resistance multiplied by $${p.n}$.`,
      part('cer', 'What changes about the final charge and charging time?', { groups: p => [
        ['Same final charge, but it takes longer', 'Less final charge, in the same time', 'More final charge, and it takes longer'],
        [T`$Q_f = C\varepsilon$ has no $R$ in it, while $\tau = RC$ is multiplied by $${p.n}$`, 'A larger resistor limits how much charge can ever flow', 'The battery supplies more energy to a larger resistor'],
        ['A smaller current delivers the same charge more slowly', 'The resistor stores part of the charge', 'The capacitance increases with resistance']
      ] }, ['What is the current once charging is over?'], 'With no final current, the resistor has no voltage, so the capacitor reaches the full emf.')));

  /* ---------- lesson notes ---------- */
  const note = (idea, equations, example) => ({ idea, equations, example });
  Object.assign(NOTES, {
    unit4_lesson1: note('Current is the rate at which charge passes a point. Electrons drift very slowly even when the current is large.',
      [T`$I = \dfrac{dq}{dt}$`, T`$I = nqv_dA,\quad J = I/A$`], T`If $q = 3t^2$, then $I = 6t$.`),
    unit4_lesson2: note('Resistance depends on material and shape. An ohmic material has the same resistance at any voltage.',
      [T`$V = IR$`, T`$R = \dfrac{\rho L}{A}$`], T`Doubling a wire's length doubles $R$. Doubling its diameter divides $R$ by 4.`),
    unit4_lesson3: note('Resistors turn electrical energy into heat. Choose the power formula that uses what is shared: current in series, voltage in parallel.',
      [T`$P = IV = I^2R = V^2/R$`], T`$12\text{ V}$ across $6\ \Omega$ dissipates $24\text{ W}$.`),
    unit4_lesson4: note('A real battery behaves like an ideal emf in series with an internal resistance.',
      [T`$V_{terminal} = \varepsilon - Ir$`, T`$I = \varepsilon/(R+r)$`], T`$\varepsilon = 9\text{ V}$, $r = 1\ \Omega$, $R = 8\ \Omega$ gives $1\text{ A}$ and $8\text{ V}$ at the terminals.`),
    unit4_lesson5: note('Simplify parallel and series groups to one resistance, find the total current, then work back out.',
      [T`$R_s = \sum R_i$`, T`$\dfrac{1}{R_p} = \sum\dfrac{1}{R_i}$`], T`$2\ \Omega$ plus a $6\ \Omega \parallel 3\ \Omega$ pair is $4\ \Omega$.`),
    unit4_lesson6: note('Choose a direction for each current. Apply the junction rule, then walk around loops adding voltage changes. A negative answer means the current flows the other way.',
      [T`$\sum I_{in} = \sum I_{out}$`, T`$\sum \Delta V = 0$ around a loop`], T`Going with the current through a resistor gives $-IR$.`),
    unit4_lesson7: note('A capacitor charges and discharges exponentially. At first an uncharged capacitor acts like a wire, and after a long time like a break.',
      [T`$\tau = RC$`, T`Charging: $q = C\varepsilon(1-e^{-t/\tau})$`, T`Discharging: $q = q_0e^{-t/\tau}$`], T`After one time constant, a charging capacitor holds about 63% of its final charge.`)
  });
})();
