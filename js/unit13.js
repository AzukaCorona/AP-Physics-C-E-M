/* Unit 13 (Electromagnetic Induction): lesson notes and questions. T is String.raw. */
(() => {
  const T = String.raw;
  const MU0 = 4 * Math.PI * 1e-7;
  const dec = x => Number(x.toPrecision(3));
  const noisy = (v, seed, i) => v * (1 + 0.012 * Math.sin(seed * 7 + i * 2.3));

  const num = (prompt, unit, answer, hints, explain, tolerance) => ({ type: 'numeric', prompt, unit, answer, hints, explain, tolerance });
  const sym = (prompt, vars, answer, hints, explain) => ({ type: 'symbolic', prompt, vars, answer, hints, explain });
  const mcq = (prompt, options, hints, explain) => ({ type: 'mcq', prompt, options, hints, explain });
  const graphs = (prompt, axes, options, hints, explain) => ({ type: 'graph_mcq', prompt, axes, options, hints, explain });
  const part = (type, prompt, spec, hints, explain) => ({ type, prompt: () => prompt, hints: () => hints, explain: () => explain, ...spec });
  const q = (id, title, params, stem, ...parts) => ({ id, title, params, stem, parts });
  const add = (lesson, ...list) => QUESTIONS['unit6_lesson' + lesson] = list;
  const pick = (...list) => list.map(([text, why], i) => i === 0 ? { text, correct: true } : { text, why });
  const levels = (...list) => list.map(([v, label]) => ({ v, label }));
  const turn = ccw => ccw ? 'Counterclockwise' : 'Clockwise';

  /* ---------- 13.1 Flux and Faraday's law ---------- */
  add(1,
    q('average_emf', 'A changing field', { N: { choices: [50, 100, 200] }, A: { choices: [20, 40, 60] }, B: { choices: [0.3, 0.5, 0.8] }, t: { choices: [0.1, 0.2, 0.5] } },
      p => T`A $${p.N}$-turn coil of area $${p.A}\text{ cm}^2$ faces a field that rises from zero to $${p.B}\text{ T}$ in $${p.t}\text{ s}$.`,
      num(() => 'Find the magnitude of the average emf.', 'V', p => p.N * p.B * p.A * 1e-4 / p.t, () => [T`$\mathcal E = N\,\Delta\Phi/\Delta t$`], p => T`$\mathcal E = ${sci(p.N * p.B * p.A * 1e-4 / p.t)}\text{ V}$`)),
    q('quadratic_flux', 'Flux that varies with time', { a: { choices: [2, 3, 5] }, t: { choices: [1, 2, 4] }, R: { choices: [4, 6, 10] } },
      p => T`The flux through a single loop is $\Phi = ${p.a}t^2$ (in webers, $t$ in seconds). The loop has resistance $${p.R}\ \Omega$.`,
      num(p => T`Find the emf magnitude at $t = ${p.t}\text{ s}$.`, 'V', p => 2 * p.a * p.t, () => [T`$\mathcal E = -d\Phi/dt$`], p => T`$|\mathcal E| = ${2 * p.a}t = ${2 * p.a * p.t}\text{ V}$`),
      num(() => 'Find the current at that moment.', 'A', p => 2 * p.a * p.t / p.R, () => [T`$I = \mathcal E/R$`], p => T`$I = ${sci(2 * p.a * p.t / p.R)}\text{ A}$`)),
    q('rotating_emf', 'A rotating coil', { n: { choices: [1, 2, 3] } },
      p => T`A coil of $N$ turns and area $A$ rotates in a field $B$, so $\Phi = BA\cos(${p.n === 1 ? '' : p.n}\omega t)$ per turn.`,
      sym(() => T`Derive the emf as a function of time. Type <code>w</code> for $\omega$.`, ['N', 'B', 'A', 'w', 't'], (v, p) => v.N * v.B * v.A * p.n * v.w * Math.sin(p.n * v.w * v.t), () => [T`$\mathcal E = -N\,d\Phi/dt$`, 'Use the chain rule.'], p => T`$\mathcal E = ${p.n === 1 ? '' : p.n}NBA\omega\sin(${p.n === 1 ? '' : p.n}\omega t)$`)),
    q('emf_from_graph', 'From flux to emf', { h: { choices: [2, 4, 6] } },
      () => 'The graph shows the flux through a single loop over time.',
      graphs(() => 'Which graph shows the induced emf?', p => ({ xLabel: 't (s)', yLabel: 'emf (V)', xRange: [0, 4], yRange: [-1.3 * p.h, 1.3 * p.h] }),
        p => { const f = t => t < 1 ? -p.h : t < 2 ? 0 : p.h / 2; return [
          { fn: f, correct: true }, { fn: t => -f(t), why: 'The emf is the negative of the slope.' },
          { fn: t => t < 1 ? p.h * t : t < 2 ? p.h : p.h - p.h / 2 * (t - 2), why: 'That is the flux itself. The emf is its rate of change.' }, { fn: t => Math.abs(f(t)), why: 'The emf changes sign when the slope does.' }]; },
        () => ['Find each slope, then change its sign.'], () => T`$\mathcal E = -d\Phi/dt$.`)),
    q('flux_near_wire', 'Flux beside a wire', { n: { choices: [2, 3, 4] } },
      p => T`A rectangle of length $L$ lies in the plane of a long wire carrying current $I$. Its sides of length $L$ are parallel to the wire at distances $a$ and $${p.n}a$.`,
      sym(() => T`Derive the flux through the rectangle. Type <code>mu0</code> and <code>ln()</code>.`, ['mu0', 'I', 'L'], (v, p) => v.mu0 * v.I * v.L * Math.log(p.n) / (2 * Math.PI), p => [T`$B = \mu_0I/2\pi r$ is not uniform.`, T`$\Phi = \int_a^{${p.n}a} B\,L\,dr$`], p => T`$\Phi = \dfrac{\mu_0IL}{2\pi}\ln ${p.n}$`)));
  QUESTIONS.unit6_lesson1[3].graph = p => ({ xLabel: 't (s)', yLabel: 'flux (Wb)', xRange: [0, 4], yRange: [0, 1.25 * p.h], fn: t => t < 1 ? p.h * t : t < 2 ? p.h : p.h - p.h / 2 * (t - 2) });

  /* ---------- 13.2 Lenz's law ---------- */
  add(2,
    q('uniform_change', 'Which way does the current go?', { dir: { choices: ['out of', 'into'] }, change: { choices: ['increasing', 'decreasing'] } },
      p => `A loop lies flat on the page in a magnetic field pointing ${p.dir} the page. The field is ${p.change}.`,
      mcq(() => 'What is the direction of the induced current?', p => { const ccw = (p.dir === 'out of') !== (p.change === 'increasing'); return pick([turn(ccw)], [turn(!ccw), 'The induced field opposes the change in flux, not necessarily the field.'], ['There is no current', 'The flux is changing.']); },
        () => ['First decide which way the induced field must point.'], () => 'The induced field opposes the change in flux.')),
    q('magnet_and_loop', 'A moving magnet', { pole: { choices: ['north', 'south'] }, move: { choices: ['toward', 'away from'] } },
      p => `The ${p.pole} pole of a bar magnet faces a loop and moves ${p.move} it. You look at the loop from the magnet's side.`,
      mcq(() => 'Which way does the induced current flow?', p => { const ccw = (p.pole === 'north') === (p.move === 'toward'); return pick([turn(ccw)], [turn(!ccw), 'Decide what pole the loop must present to oppose the motion.'], ['There is no current', 'The flux changes as the magnet moves.']); },
        () => ['Field lines leave a north pole.'], () => 'The loop acts as a magnet that opposes the motion.'),
      mcq(() => 'What is the force between them?', p => pick([p.move === 'toward' ? 'Repulsive' : 'Attractive'], [p.move === 'toward' ? 'Attractive' : 'Repulsive', 'That would speed the motion up and create energy.'], ['Zero', 'The induced current makes the loop a magnet.']),
        () => ["Lenz's law opposes the change."], () => 'The force always resists the relative motion.')),
    q('tube_drop', 'A magnet in a copper tube', { m: { choices: ['copper', 'aluminum'] } },
      p => `A strong magnet is dropped down a vertical ${p.m} tube. The metal is not magnetic.`,
      part('cer', 'How does it fall? Build an argument.', { groups: () => [
        ['More slowly than in free fall', 'In free fall', 'Faster than free fall'],
        ['The changing flux drives currents in the tube wall', 'The metal is attracted to the magnet like iron', 'Air resistance is the only other force'],
        ['By Lenz’s law those currents push back against the motion', 'Nonmagnetic metals cannot interact with magnets', 'Induced currents add energy to the magnet']
      ] }, ['What changes in each ring of the tube as the magnet passes?'], 'Induced currents oppose the motion and turn kinetic energy into heat.')),
    q('sliding_loop', 'A loop on the move', { d: { choices: ['right', 'left', 'up', 'down'] } },
      p => `A loop moves ${p.d} while staying completely inside a large uniform magnetic field perpendicular to it.`,
      mcq(() => 'What current is induced?', () => pick(['None'], ['Clockwise', 'Is the flux changing?'], ['Counterclockwise', 'Is the flux changing?'], ['It alternates', 'The flux is constant.']), () => ['Check whether the flux changes.'], () => 'Motion alone induces nothing. The flux must change.')));

  /* ---------- 13.3 Motional emf and braking ---------- */
  add(3,
    q('sliding_bar', 'A bar on rails', { B: { choices: [0.2, 0.5, 0.8] }, L: { choices: [0.2, 0.5] }, v: { min: 2, max: 9, decimals: 1 }, R: { choices: [2, 4, 5] } },
      p => T`A bar of length $${p.L}\text{ m}$ slides at $${p.v}\text{ m/s}$ on rails in a perpendicular $${p.B}\text{ T}$ field. The circuit resistance is $${p.R}\ \Omega$.`,
      num(() => 'Find the emf.', 'V', p => p.B * p.L * p.v, () => [T`$\mathcal E = BLv$`], p => T`$\mathcal E = ${sci(p.B * p.L * p.v)}\text{ V}$`),
      num(() => 'Find the current.', 'A', p => p.B * p.L * p.v / p.R, () => [T`$I = \mathcal E/R$`], p => T`$I = ${sci(p.B * p.L * p.v / p.R)}\text{ A}$`),
      num(() => 'What force keeps the bar at constant speed?', 'N', p => p.B ** 2 * p.L ** 2 * p.v / p.R, () => [T`It balances $F = ILB$.`], p => T`$F = ${sci(p.B ** 2 * p.L ** 2 * p.v / p.R)}\text{ N}$`)),
    q('terminal_speed', 'A falling rod', { n: { choices: [1, 2, 3] } },
      p => T`A rod of mass $${p.n === 1 ? '' : p.n}m$ and length $L$ falls while touching two vertical rails, closing a circuit of resistance $R$ in a horizontal field $B$.`,
      sym(() => 'Derive its terminal speed.', ['m', 'g', 'R', 'B', 'L'], (v, p) => p.n * v.m * v.g * v.R / (v.B ** 2 * v.L ** 2), () => ['At terminal speed the magnetic force equals the weight.'], p => T`$v_t = \dfrac{${p.n === 1 ? '' : p.n}mgR}{B^2L^2}$`)),
    q('braking_graph', 'Magnetic braking', { v: { choices: [4, 6, 8] } },
      p => T`A bar on horizontal frictionless rails is pushed to $${p.v}\text{ m/s}$ and released. It slows with time constant $1\text{ s}$.`,
      graphs(() => 'Which graph shows its speed?', p => ({ xLabel: 't (s)', yLabel: 'v (m/s)', xRange: [0, 4], yRange: [0, 1.25 * p.v] }),
        p => [{ fn: t => p.v * Math.exp(-t), correct: true }, { fn: t => Math.max(0, p.v * (1 - t / 2)), why: 'The braking force weakens as the bar slows.' }, { fn: () => p.v, why: 'The induced current causes a retarding force.' }, { fn: t => p.v * (1 - Math.exp(-t)), why: 'The bar slows down.' }],
        () => [T`The force is proportional to $v$.`], () => T`$m\,dv/dt = -B^2L^2v/R$ gives exponential decay.`)),
    q('falling_sketch', 'Sketch: reaching terminal speed', { s: { choices: ['rod on vertical rails', 'square loop entering a tall field region', 'magnet in a long copper tube'] } },
      p => T`A ${p.s} starts from rest and approaches terminal speed $v_t$ with time constant $\tau$.`,
      part('sketch', 'Sketch its speed against time.', {
        // By 3τ the speed is about 95% of terminal.
        axes: () => ({ xLabel: 't', yLabel: 'v', xTicks: ['0', 'τ', '2τ', '3τ'], levels: levels([0, '0'], [0.63, '0.63vt'], [0.86, '0.86vt'], [0.95, '0.95vt']) }),
        answer: () => [[0, 1, 1], [1, 2, 1], [2, 3, 1]]
      }, ['The speed rises quickly at first, then levels off.', T`After $\tau$ it reaches 63%, and after $2\tau$, 86%.`], 'The net force shrinks as the speed grows.')),
    q('rotating_rod', 'A spinning rod', { B: { choices: [0.2, 0.5] }, w: { choices: [10, 20, 50] }, L: { choices: [0.3, 0.4, 0.6] } },
      p => T`A $${p.L}\text{ m}$ rod rotates about one end at $${p.w}\text{ rad/s}$ in a $${p.B}\text{ T}$ field parallel to the axis.`,
      num(() => 'Find the emf between its ends.', 'V', p => p.B * p.w * p.L ** 2 / 2, () => [T`Each element moves at $v=\omega r$.`, T`$\mathcal E = \int_0^L B\omega r\,dr$`], p => T`$\mathcal E = \tfrac12 B\omega L^2 = ${sci(p.B * p.w * p.L ** 2 / 2)}\text{ V}$`)));
  /* ---------- 13.4 Self-inductance ---------- */
  add(4,
    q('solenoid_l', 'Inductance of a solenoid', { N: { choices: [200, 500, 1000] }, A: { choices: [2, 5, 10] }, l: { choices: [10, 20, 25] } },
      p => T`A solenoid has $${p.N}$ turns, area $${p.A}\text{ cm}^2$ and length $${p.l}\text{ cm}$.`,
      num(() => 'Find its inductance.', 'mH', p => MU0 * p.N ** 2 * p.A * 1e-4 / (p.l / 100) * 1000, () => [T`$L = \mu_0N^2A/\ell$`], p => T`$L = ${sci(MU0 * p.N ** 2 * p.A * 1e-4 / (p.l / 100) * 1000)}\text{ mH}$`)),
    q('back_emf', 'Changing current', { L: { choices: [0.2, 0.5, 2] }, a: { choices: [1, 2, 5] }, b: { choices: [6, 8, 12] }, t: { choices: [0.1, 0.2, 0.4] } },
      p => T`The current in a $${p.L}\text{ H}$ inductor rises steadily from $${p.a}\text{ A}$ to $${p.b}\text{ A}$ in $${p.t}\text{ s}$.`,
      num(() => 'Find the magnitude of the self-induced emf.', 'V', p => p.L * (p.b - p.a) / p.t, () => [T`$|\mathcal E| = L\,|dI/dt|$`], p => T`$\mathcal E = ${sci(p.L * (p.b - p.a) / p.t)}\text{ V}$`)),
    q('turns_scaling', 'More turns', { n: { choices: [2, 3, 4] } },
      p => T`A solenoid's number of turns is multiplied by $${p.n}$ while its length and area stay the same.`,
      mcq(() => 'What happens to its inductance?', p => pick([`It is multiplied by ${p.n * p.n}`], [`It is multiplied by ${p.n}`, 'Both the field and the flux linkage grow.'], ['It is unchanged', 'Inductance depends on geometry, including turns.'], [`It is divided by ${p.n}`, 'More turns mean more inductance.']),
        () => [T`$L = \mu_0N^2A/\ell$`], () => T`$L \propto N^2$.`)),
    q('derive_solenoid', 'Derive: inductance', { n: { choices: [1, 2, 3] } },
      p => T`A long solenoid has $N$ turns, cross-section $A$ and length $${p.n === 1 ? '' : p.n}\ell$.`,
      sym(() => T`Derive its self-inductance. Type <code>mu0</code> and <code>l</code> for $\ell$.`, ['mu0', 'N', 'A', 'l'], (v, p) => v.mu0 * v.N ** 2 * v.A / (p.n * v.l), () => [T`Find $B$, then $L = N\Phi/I$.`], p => T`$L = \dfrac{\mu_0N^2A}{${p.n === 1 ? '' : p.n}\ell}$`)),
    q('inductor_energy', 'Energy in an inductor', { n: { choices: [2, 3, 4] } },
      p => T`An inductor $L$ carries current $${p.n}I$.`,
      sym(() => 'Derive the energy stored.', ['L', 'I'], (v, p) => v.L * (p.n * v.I) ** 2 / 2, () => [T`$U = \tfrac12LI^2$`], p => T`$U = ${p.n ** 2 / 2}LI^2$`)));

  /* ---------- 13.5 LR circuits ---------- */
  add(5,
    q('lr_growth', 'Switching on', { V: { choices: [6, 12, 24] }, R: { choices: [2, 4, 8] }, L: { choices: [0.4, 1, 2] } },
      p => T`A $${p.V}\text{ V}$ battery is connected to $R = ${p.R}\ \Omega$ and $L = ${p.L}\text{ H}$ in series.`,
      num(() => 'Find the time constant.', 's', p => p.L / p.R, () => [T`$\tau = L/R$`], p => T`$\tau = ${dec(p.L / p.R)}\text{ s}$`),
      num(() => 'Find the current after a very long time.', 'A', p => p.V / p.R, () => ['A steady current gives no inductor emf.'], p => T`$I = V/R = ${p.V / p.R}\text{ A}$`),
      num(() => 'Find the current after one time constant.', 'A', p => p.V / p.R * (1 - Math.exp(-1)), () => [T`$I = \frac{V}{R}(1-e^{-t/\tau})$`], p => T`$I = ${sci(p.V / p.R * (1 - Math.exp(-1)))}\text{ A}$`)),
    q('lr_instant', 'The first instant', { V: { choices: [9, 12, 20] }, R: { choices: [3, 5] } },
      p => T`A switch closes, connecting a $${p.V}\text{ V}$ battery, a $${p.R}\ \Omega$ resistor and an inductor in series.`,
      num(() => 'What is the current immediately after closing?', 'A', () => 0, () => ['An inductor resists a sudden change in current.'], () => 'The current starts at zero.'),
      num(() => 'What is the voltage across the inductor at that instant?', 'V', p => p.V, () => ['With no current, what is the resistor voltage?'], p => T`All $${p.V}\text{ V}$ is across the inductor.`)),
    q('lr_time', 'How long to get there?', { n: { choices: [2, 4, 5, 10] } },
      p => T`Current grows in a series LR circuit after the switch closes.`,
      sym(p => T`Derive the time for the current to reach $${p.n - 1}/${p.n}$ of its final value. Use <code>ln()</code>.`, ['L', 'R'], (v, p) => v.L / v.R * Math.log(p.n), () => [T`Set $1-e^{-tR/L}$ equal to the fraction.`], p => T`$t = \dfrac{L}{R}\ln ${p.n}$`)),
    q('lr_sketch', 'Sketch: current in an LR circuit', { s: { choices: ['growth', 'decay'] } },
      p => T`In an LR circuit the current undergoes ${p.s} with time constant $\tau$. Its largest value is $I_0$.`,
      part('sketch', 'Sketch the current against time.', {
        axes: p => ({ xLabel: 't', yLabel: 'I', xTicks: ['0', 'τ', '2τ'], levels: p.s === 'decay' ? levels([0, '0'], [0.14, '0.14I₀'], [0.37, '0.37I₀'], [1, 'I₀']) : levels([0, '0'], [0.63, '0.63I₀'], [0.86, '0.86I₀'], [1, 'I₀']) }),
        answer: p => p.s === 'decay' ? [[3, 2, 1], [2, 1, 1]] : [[0, 1, 1], [1, 2, 1]]
      }, ['Both cases change fastest at the start.'], 'Each time constant closes 63% of the remaining gap.')),
    q('lr_equation', 'The differential equation', { e: { choices: ['ε', 'V'] } },
      p => `A battery of emf ${p.e} drives a resistor R and inductor L in series.`,
      mcq(() => 'Which equation is correct while the current grows?', p => { const E = p.e === 'ε' ? T`\varepsilon` : 'V'; return pick([`$${E} - IR - L\\dfrac{dI}{dt} = 0$`], [`$${E} - IR + L\\dfrac{dI}{dt} = 0$`, 'The inductor opposes the increase.'], [`$${E} - L I - R\\dfrac{dI}{dt} = 0$`, 'The roles of R and L are swapped.'], [`$IR + L\\dfrac{dI}{dt} = 0$`, 'That describes decay without a battery.']); },
        () => ['Apply the loop rule.'], () => 'The battery voltage is shared between the resistor and inductor.')),
    q('lr_lab', 'Measuring inductance', { tau: { choices: [4, 5, 8] }, seed: { choices: [1, 2, 3] } },
      () => T`A student records a decaying current in a circuit with total resistance $50\ \Omega$.`,
      part('linearize', 'Linearize the data.', {
        columns: () => ['t (ms)', 'I (mA)'],
        data: p => [0, 2, 4, 6, 8].map((t, i) => [t, Number(noisy(200 * Math.exp(-t / p.tau), p.seed, i).toPrecision(3))]),
        accept: [[0, 1]],
        x: () => [{ label: 't (ms)', f: r => r[0] }, { label: 't² (ms²)', f: r => r[0] ** 2 }],
        y: () => [{ label: 'I (mA)', f: r => r[1] }, { label: 'ln I', f: r => Math.log(r[1]) }, { label: '1/I', f: r => 1 / r[1] }]
      }, [T`$I = I_0e^{-t/\tau}$`], T`$\ln I$ against $t$ has slope $-1/\tau$.`),
      num(() => 'Find the inductance.', 'H', p => 50 * p.tau / 1000, () => [T`slope $= -R/L$`, 'Time is in milliseconds.'], p => T`$L = R\tau \approx ${dec(50 * p.tau / 1000)}\text{ H}$`, 0.08)));

  /* ---------- 13.6 Induction practice ---------- */
  add(6,
    q('pull_loop', 'Pulling a loop out', { B: { choices: [0.4, 0.5, 1] }, w: { choices: [0.1, 0.2] }, v: { choices: [2, 3, 5] }, R: { choices: [0.5, 2] } },
      p => T`A rectangular loop of width $${p.w}\text{ m}$ and resistance $${p.R}\ \Omega$ is pulled out of a $${p.B}\text{ T}$ field at $${p.v}\text{ m/s}$.`,
      num(() => 'Find the current.', 'A', p => p.B * p.w * p.v / p.R, () => [T`$\mathcal E = Bwv$`], p => T`$I = ${sci(p.B * p.w * p.v / p.R)}\text{ A}$`),
      num(() => 'Find the power dissipated.', 'W', p => (p.B * p.w * p.v) ** 2 / p.R, () => [T`$P = \mathcal E^2/R$`], p => T`$P = ${sci((p.B * p.w * p.v) ** 2 / p.R)}\text{ W}$`)),
    q('pull_force', 'The force needed', { n: { choices: [2, 3, 4] } },
      p => T`A loop of width $w$ and resistance $R$ leaves a field $B$ at speed $${p.n}v$.`,
      sym(() => 'Derive the pulling force needed for constant speed.', ['B', 'w', 'v', 'R'], (v, p) => p.n * v.B ** 2 * v.w ** 2 * v.v / v.R, () => [T`$F = IwB$`], p => T`$F = \dfrac{${p.n}B^2w^2v}{R}$`)),
    q('rank_emf', 'Rank the emfs', { B: { choices: [0.2, 0.4] } },
      p => T`Rectangular loops leave a $${p.B}\text{ T}$ field. Width means the side along the field boundary.`,
      part('rank', 'Rank the induced emfs.', { items: () => [
        { text: 'Width $w$, speed $v$', value: 1 }, { text: 'Width $2w$, speed $v$', value: 2 }, { text: 'Width $w$, speed $3v$', value: 3 }, { text: 'Width $2w$, speed $v/2$', value: 1 }, { text: 'Any width, at rest', value: 0 }
      ] }, [T`$\mathcal E = Bwv$`], 'Compare width times speed.')),
    q('ways_to_induce', 'What induces an emf?', { s: { choices: ['coil', 'wire loop'] } },
      p => `A ${p.s} sits in a magnetic field.`,
      part('select', 'Which of these induce an emf in it?', { items: () => [
        { text: 'Changing the strength of the field', correct: true }, { text: 'Rotating it so its angle to the field changes', correct: true }, { text: 'Changing its area', correct: true },
        { text: 'Sliding it without rotating within a uniform field', correct: false, why: 'The flux does not change.' }, { text: 'Holding it still in a strong steady field', correct: false, why: 'Strength alone does nothing. The flux must change.' }
      ] }, [T`$\Phi = BA\cos\theta$`], 'Anything that changes $B$, $A$ or the angle changes the flux.')),
    q('faraday_design', 'Testing Faraday’s law', { N: { choices: [100, 200, 400] } },
      p => `You want to test whether induced emf is proportional to the rate of change of flux, using a ${p.N}-turn coil.`,
      part('select', 'Which equipment do you need?', { items: () => [
        { text: 'A second coil connected to a supply that ramps current at chosen rates', correct: true }, { text: 'A voltage sensor across the test coil', correct: true }, { text: 'A current sensor on the supply coil', correct: true },
        { text: 'A battery in series with the test coil', correct: false, why: 'That would mix an outside voltage into the induced one.' }, { text: 'A compass', correct: false, why: 'It cannot measure a rate of change.' }
      ] }, ['You must control the rate of change and measure the emf.'], 'Drive a known changing field and record both signals.'),
      part('written', 'Describe how you would analyze the data to test the claim.', { checklist: () => [
        'Using several different rates of change', 'Plotting emf against the rate of change of current', 'A straight line through the origin supports proportionality', 'Keeping the coils’ positions fixed'
      ] }, [], 'A linear graph through the origin supports the claim.')));

  /* ---------- 13.7 Mutual inductance ---------- */
  add(7,
    q('mutual_emf', 'Emf in a second coil', { M: { choices: [5, 20, 50] }, r: { choices: [100, 200, 400] } },
      p => T`Two coils have mutual inductance $${p.M}\text{ mH}$. The current in the first changes at $${p.r}\text{ A/s}$.`,
      num(() => 'Find the emf in the second coil.', 'V', p => p.M / 1000 * p.r, () => [T`$\mathcal E_2 = M\,dI_1/dt$`], p => T`$\mathcal E_2 = ${sci(p.M / 1000 * p.r)}\text{ V}$`)),
    q('find_mutual', 'Finding M', { e: { choices: [2, 4, 6] }, r: { choices: [50, 80, 200] } },
      p => T`A current changing at $${p.r}\text{ A/s}$ in one coil induces $${p.e}\text{ V}$ in another.`,
      num(() => 'Find the mutual inductance.', 'mH', p => p.e / p.r * 1000, () => [T`$M = \mathcal E/(dI/dt)$`], p => T`$M = ${sci(p.e / p.r * 1000)}\text{ mH}$`)),
    q('nested_solenoids', 'Nested solenoids', { n: { choices: [1, 2, 3] } },
      p => T`A short coil of $N_2$ turns is wound around the middle of a long solenoid with $N_1$ turns, length $${p.n === 1 ? '' : p.n}\ell$ and area $A$.`,
      sym(() => T`Derive the mutual inductance. Type <code>mu0</code>, <code>N1</code>, <code>N2</code> and <code>l</code>.`, ['mu0', 'N1', 'N2', 'A', 'l'], (v, p) => v.mu0 * v.N1 * v.N2 * v.A / (p.n * v.l), () => ['Find the flux from the solenoid through one turn of the coil.', T`$M = N_2\Phi/I_1$`], p => T`$M = \dfrac{\mu_0N_1N_2A}{${p.n === 1 ? '' : p.n}\ell}$`)),
    q('steady_primary', 'A steady current', { I: { choices: [3, 10, 50] } },
      p => T`Coil 1 carries a steady $${p.I}\text{ A}$. Coil 2 sits beside it, and neither moves.`,
      mcq(() => 'What emf appears in coil 2?', () => pick(['Zero'], ['Proportional to the current', 'Only a changing current induces an emf.'], ['Equal to the emf across coil 1', 'The coils are linked only through changing flux.'], ['It depends on the number of turns', 'With constant flux, any number of turns gives zero.']),
        () => ['Is the flux changing?'], () => 'Constant current means constant flux.')));

  /* ---------- 13.8 LC circuits ---------- */
  const lc = { L: { choices: [2, 5, 20] }, C: { choices: [5, 20, 50] } };
  const w = p => 1 / Math.sqrt(p.L * 1e-3 * p.C * 1e-6);
  add(8,
    q('lc_period', 'Oscillation rate', lc,
      p => T`A $${p.L}\text{ mH}$ inductor is connected to a charged $${p.C}\ \mu\text{F}$ capacitor.`,
      num(() => 'Find the angular frequency.', 'rad/s', w, () => [T`$\omega = 1/\sqrt{LC}$`], p => T`$\omega = ${sci(w(p))}\text{ rad/s}$`),
      num(() => 'Find the period.', 'ms', p => 2 * Math.PI / w(p) * 1000, () => [T`$T = 2\pi/\omega$`], p => T`$T = ${sci(2 * Math.PI / w(p) * 1000)}\text{ ms}$`)),
    q('lc_max_current', 'Maximum current', { ...lc, Q: { choices: [50, 100, 200] } },
      p => T`In an LC circuit with $L=${p.L}\text{ mH}$ and $C=${p.C}\ \mu\text{F}$, the maximum capacitor charge is $${p.Q}\ \mu\text{C}$.`,
      num(() => 'Find the maximum current.', 'A', p => p.Q * 1e-6 * w(p), () => [T`$I_{max} = \omega Q$`], p => T`$I_{max} = ${sci(p.Q * 1e-6 * w(p))}\text{ A}$`)),
    q('lc_current_graph', 'Charge and current', { I: { choices: [2, 4, 6] } },
      p => T`The capacitor charge is $q = Q\cos\omega t$, with period $4\text{ s}$ and current amplitude $${p.I}\text{ A}$. Take $i = dq/dt$.`,
      graphs(() => 'Which graph shows the current?', p => ({ xLabel: 't (s)', yLabel: 'i (A)', xRange: [0, 4], yRange: [-1.3 * p.I, 1.3 * p.I] }),
        p => [{ fn: t => -p.I * Math.sin(Math.PI * t / 2), correct: true }, { fn: t => p.I * Math.sin(Math.PI * t / 2), why: 'The charge is falling at first, so dq/dt is negative.' }, { fn: t => p.I * Math.cos(Math.PI * t / 2), why: 'That is the shape of the charge.' }, { fn: t => -p.I * Math.cos(Math.PI * t / 2), why: 'The current is zero when the charge is at a maximum.' }],
        () => ['Differentiate the charge.'], () => T`$i = -\omega Q\sin\omega t$.`)),
    q('lc_energy', 'Where is the energy?', { f: { choices: ['one quarter', 'one half', 'three quarters'] } },
      p => `An ideal LC circuit starts with the capacitor fully charged. Consider the moment ${p.f} of a period later.`,
      mcq(() => 'Where is the energy?', p => { const right = p.f === 'one half' ? 'All in the capacitor' : 'All in the inductor'; return ['All in the capacitor', 'All in the inductor', 'Split equally', 'It has been dissipated'].map(t => t === right ? { text: t, correct: true } : { text: t, why: 'Energy swaps between the two every quarter period, with no loss.' }); },
        () => ['The charge follows a cosine.'], () => 'Energy moves fully from one to the other every quarter period.')),
    q('lc_split', 'Sharing the energy', { n: { choices: [1, 3, 4, 8] } },
      p => T`The maximum charge in an LC circuit is $Q$. At some instant the inductor's energy is $${p.n}$ times the capacitor's.`,
      sym(() => 'Derive the magnitude of the capacitor charge then.', ['Q'], (v, p) => v.Q / Math.sqrt(p.n + 1), p => ['Total energy is constant.', T`$q^2/2C \times (1+${p.n}) = Q^2/2C$`], p => T`$q = Q/\sqrt{${p.n + 1}}$`)));

  /* ---------- lesson notes ---------- */
  const note = (idea, equations, example) => ({ idea, equations, example });
  Object.assign(NOTES, {
    unit6_lesson1: note('An emf is induced whenever the magnetic flux through a loop changes.', [T`$\Phi_B = \displaystyle\int\vec B\cdot d\vec A$`, T`$\mathcal E = -N\dfrac{d\Phi_B}{dt}$`], T`If $\Phi = 3t^2$, then at $t=2$ the emf has size $12\text{ V}$.`),
    unit6_lesson2: note('The induced current makes a field that opposes the change in flux.', [T`The minus sign in $\mathcal E = -d\Phi/dt$`], T`A north pole approaching a loop induces a current that repels it.`),
    unit6_lesson3: note('A conductor moving through a field has an emf. The resulting current feels a force that opposes the motion.', [T`$\mathcal E = BLv$`, T`$F = \dfrac{B^2L^2v}{R}$`], T`A bar with no push slows exponentially.`),
    unit6_lesson4: note('A changing current in a coil induces an emf in the same coil that opposes the change.', [T`$L = N\Phi/I$`, T`$\mathcal E = -L\dfrac{dI}{dt}$`, T`$U = \tfrac12LI^2$`], T`A solenoid has $L = \mu_0N^2A/\ell$.`),
    unit6_lesson5: note('An inductor first behaves like a break and eventually like a plain wire. Current changes exponentially.', [T`$\tau = L/R$`, T`$I = \dfrac{\varepsilon}{R}(1-e^{-t/\tau})$`], T`After one time constant the current is at 63% of its final value.`),
    unit6_lesson6: note('Find what changes the flux, get the emf, then apply circuit and force ideas.', [T`$\mathcal E = -d\Phi/dt$`, T`$P = \mathcal E^2/R$`], T`The work done pulling a loop out of a field becomes heat.`),
    unit6_lesson7: note('A changing current in one coil induces an emf in a nearby coil.', [T`$M = N_2\Phi_{21}/I_1$`, T`$\mathcal E_2 = -M\dfrac{dI_1}{dt}$`], T`$M = 10\text{ mH}$ and $100\text{ A/s}$ give $1\text{ V}$.`),
    unit6_lesson8: note('Energy swaps back and forth between the capacitor and the inductor, like a mass on a spring.', [T`$\omega = 1/\sqrt{LC}$`, T`$\dfrac{q^2}{2C} + \dfrac12LI^2 = \dfrac{Q^2}{2C}$`], T`The current is largest when the capacitor is uncharged.`)
  });
})();
