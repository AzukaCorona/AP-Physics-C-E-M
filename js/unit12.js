/* Unit 12 (Magnetic Fields and Electromagnetism): lesson notes and questions. T is String.raw. */
(() => {
  const T = String.raw;
  const E0 = 1.602e-19, MP = 1.673e-27, MU0 = 4 * Math.PI * 1e-7;
  const dec = x => Number(x.toPrecision(3));
  const noisy = (v, seed, i) => v * (1 + 0.012 * Math.sin(seed * 7 + i * 2.3));

  const num = (prompt, unit, answer, hints, explain, tolerance) => ({ type: 'numeric', prompt, unit, answer, hints, explain, tolerance });
  const sym = (prompt, vars, answer, hints, explain) => ({ type: 'symbolic', prompt, vars, answer, hints, explain });
  const mcq = (prompt, options, hints, explain) => ({ type: 'mcq', prompt, options, hints, explain });
  const graphs = (prompt, axes, options, hints, explain) => ({ type: 'graph_mcq', prompt, axes, options, hints, explain });
  const part = (type, prompt, spec, hints, explain) => ({ type, prompt: () => prompt, hints: () => hints, explain: () => explain, ...spec });
  const q = (id, title, params, stem, ...parts) => ({ id, title, params, stem, parts });
  const add = (lesson, ...list) => QUESTIONS['unit5_lesson' + lesson] = list;
  const pick = (...list) => list.map(([text, why], i) => i === 0 ? { text, correct: true } : { text, why });
  const levels = (...list) => list.map(([v, label]) => ({ v, label }));

  /* ---------- directions, worked out with a real cross product ---------- */
  const DIR = { 'to the right (+x)': [1, 0, 0], 'to the left (−x)': [-1, 0, 0], 'up (+y)': [0, 1, 0], 'down (−y)': [0, -1, 0], 'out of the page (+z)': [0, 0, 1], 'into the page (−z)': [0, 0, -1] };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const name = v => Object.keys(DIR).find(k => DIR[k].every((c, i) => c === v[i]));
  const directions = (right, why) => Object.keys(DIR).map(k => k === right ? { text: k, correct: true } : { text: k, why });
  // Each pair is perpendicular.
  const PAIRS = [['to the right (+x)', 'into the page (−z)'], ['to the right (+x)', 'up (+y)'], ['up (+y)', 'out of the page (+z)'], ['down (−y)', 'to the right (+x)'], ['into the page (−z)', 'up (+y)'], ['to the left (−x)', 'out of the page (+z)']];
  const pair = { choices: [0, 1, 2, 3, 4, 5] };

  /* ---------- 12.1 Force on a moving charge ---------- */
  add(1,
    q('force_direction_b', 'Direction of the force', { k: pair, c: { choices: ['proton', 'electron'] } },
      p => `A single ${p.c === 'electron' ? 'electron' : 'proton'} moves ${PAIRS[p.k][0]} through a magnetic field pointing ${PAIRS[p.k][1]}.`,
      mcq(() => 'Which way is the magnetic force?', p => {
        const sign = p.c === 'proton' ? 1 : -1;
        return directions(name(cross(DIR[PAIRS[p.k][0]], DIR[PAIRS[p.k][1]]).map(c => sign * c || 0)), 'Apply the right-hand rule to $\\vec v\\times\\vec B$, then flip it for a negative charge.');
      }, () => [T`$\vec F = q\vec v\times\vec B$`], () => T`Point your fingers along $\vec v$, curl toward $\vec B$, and flip for negative $q$.`)),
    q('lorentz_value', 'Size of the force', { v: { min: 2, max: 9, decimals: 1 }, B: { choices: [0.2, 0.5, 0.8] }, th: { choices: [30, 45, 60, 90] } },
      p => T`A proton moves at $${p.v}\times10^{6}\text{ m/s}$ at $${p.th}^\circ$ to a $${p.B}\text{ T}$ field.`,
      num(() => 'Find the force magnitude.', 'N', p => E0 * p.v * 1e6 * p.B * Math.sin(p.th * Math.PI / 180), () => [T`$F = qvB\sin\theta$`], p => T`$F = ${sci(E0 * p.v * 1e6 * p.B * Math.sin(p.th * Math.PI / 180))}\text{ N}$`),
      num(() => 'Find the magnitude of its acceleration.', 'm/s²', p => E0 * p.v * 1e6 * p.B * Math.sin(p.th * Math.PI / 180) / MP, () => [T`$a = F/m_p$, with $m_p = 1.67\times10^{-27}\text{ kg}$.`], p => T`$a = ${sci(E0 * p.v * 1e6 * p.B * Math.sin(p.th * Math.PI / 180) / MP)}\text{ m/s}^2$`)),
    q('rank_lorentz', 'Rank the forces', { B: { choices: [0.1, 0.3, 0.5] } },
      p => T`Identical protons move in a $${p.B}\text{ T}$ field.`,
      part('rank', 'Rank the force magnitudes.', { items: () => [
        { text: 'Speed $v$, perpendicular to the field', value: 1 }, { text: 'Speed $2v$, perpendicular to the field', value: 2 },
        { text: T`Speed $2v$, at $30^\circ$ to the field`, value: 1 }, { text: 'Speed $3v$, parallel to the field', value: 0 }
      ] }, [T`$F \propto v\sin\theta$`], T`Compare $v\sin\theta$ for each.`)),
    q('no_work', 'Can it speed things up?', { c: { choices: ['proton', 'electron', 'alpha particle'] } },
      p => `An ${p.c === 'proton' ? 'isolated proton' : p.c} moves through a region with only a steady magnetic field.`.replace('An isolated', 'A single'),
      part('cer', 'What happens to its kinetic energy? Build an argument.', { groups: () => [
        ['It stays constant', 'It increases', 'It decreases'],
        ['The magnetic force is always perpendicular to the velocity', 'The magnetic force is zero everywhere', 'The field does not change with time, so there is no force'],
        ['A force perpendicular to the motion does no work', 'Any nonzero force does work', 'Curved paths always lose energy']
      ] }, [T`Look at the direction of $\vec v\times\vec B$.`], 'The force changes direction of motion, never speed.')));

  /* ---------- 12.2 Circular motion and selectors ---------- */
  add(2,
    q('radius', 'Radius of the circle', { v: { min: 2, max: 9, decimals: 1 }, B: { choices: [0.1, 0.25, 0.4] } },
      p => T`A proton moving at $${p.v}\times10^{5}\text{ m/s}$ is perpendicular to a $${p.B}\text{ T}$ field.`,
      num(() => 'Find the radius of its path.', 'cm', p => MP * p.v * 1e5 / (E0 * p.B) * 100, () => [T`$qvB = mv^2/r$`], p => T`$r = mv/(qB) = ${sci(MP * p.v * 1e5 / (E0 * p.B) * 100)}\text{ cm}$`)),
    q('selector', 'Velocity selector', { E: { choices: [20, 30, 60, 90] }, B: { choices: [0.1, 0.2, 0.3] } },
      p => T`Crossed fields have $E = ${p.E}\text{ kV/m}$ and $B = ${p.B}\text{ T}$.`,
      num(() => 'What speed passes straight through?', 'm/s', p => p.E * 1e3 / p.B, () => ['The electric and magnetic forces must cancel.'], p => T`$v = E/B = ${sci(p.E * 1e3 / p.B)}\text{ m/s}$`)),
    q('period_scaling', 'Changing the speed', { n: { choices: [2, 3, 4] } },
      p => T`A charge circles in a uniform field. Its speed is multiplied by $${p.n}$.`,
      mcq(() => 'What happens to the period?', p => pick(['It is unchanged'], [`It is multiplied by ${p.n}`, 'The radius grows too.'], [`It is divided by ${p.n}`, 'It goes faster around a bigger circle.'], [`It is multiplied by ${p.n * p.n}`, 'Find $T$ in terms of $m$, $q$ and $B$.']),
        () => [T`$T = 2\pi r/v$ with $r = mv/qB$.`], () => T`$T = 2\pi m/(qB)$ has no $v$.`),
      graphs(() => 'Which graph shows the radius against speed?', () => ({ xLabel: 'speed (relative)', yLabel: 'radius (relative)', xRange: [0, 4], yRange: [0, 4] }),
        () => [{ fn: v => v, correct: true }, { fn: () => 2, why: 'That is the period. The radius depends on speed.' }, { fn: v => v * v / 4, why: T`$r$ is proportional to $v$, not $v^2$.` }, { fn: v => 2 * Math.sqrt(v), why: T`$r = mv/qB$ is linear.` }],
        () => [T`$r = mv/qB$`], () => 'A straight line through the origin.')),
    q('accelerated_radius', 'Accelerate, then bend', { n: { choices: [1, 2, 4] } },
      p => T`A particle of mass $m$ and charge $q$ starts from rest, accelerates through a potential difference $${p.n === 1 ? '' : p.n}V$, and enters a field $B$ at right angles.`,
      sym(() => 'Derive the radius of its path.', ['m', 'q', 'V', 'B'], (v, p) => Math.sqrt(2 * v.m * p.n * v.V / v.q) / v.B, () => [T`First find $v$ from $qV = \tfrac12mv^2$.`], p => T`$r = \dfrac{1}{B}\sqrt{\dfrac{2m(${p.n}V)}{q}}$`)),
    q('cyclotron_lab', 'Finding the field', { B: { choices: [0.05, 0.08, 0.1] }, seed: { choices: [1, 2, 3] } },
      () => 'Protons of different speeds are bent in the same unknown field.',
      part('linearize', 'Plot the data as a straight line and fit it.', {
        columns: () => ['v (10⁵ m/s)', 'r (cm)'],
        data: p => [1, 2, 3, 4, 5].map((v, i) => [v, Number(noisy(MP * v * 1e5 / (E0 * p.B) * 100, p.seed, i).toPrecision(3))]),
        accept: [[0, 0]],
        x: () => [{ label: 'v (10⁵ m/s)', f: r => r[0] }, { label: 'v² (10¹⁰ m²/s²)', f: r => r[0] ** 2 }, { label: '1/v', f: r => 1 / r[0] }],
        y: () => [{ label: 'r (cm)', f: r => r[1] }]
      }, [T`$r = (m/qB)\,v$`], T`$r$ against $v$ has slope $m/(qB)$.`),
      num(() => 'Use your slope to find the field.', 'T', p => p.B, () => ['The slope is in cm per 10⁵ m/s. Convert it to seconds first.', T`$1\text{ cm per }10^5\text{ m/s} = 10^{-7}\text{ s}$`], p => T`$B = m/(q\cdot\text{slope}) \approx ${p.B}\text{ T}$`, 0.08)));

  /* ---------- 12.3 Magnetic forces practice ---------- */
  add(3,
    q('mass_spec', 'Mass spectrometer', { E: { choices: [40, 60, 80] }, B: { choices: [0.2, 0.4] }, r: { choices: [5, 8, 12] } },
      p => T`Singly charged ions pass a selector with $E=${p.E}\text{ kV/m}$ and $B=${p.B}\text{ T}$. In the same $${p.B}\text{ T}$ field with no $E$, they follow a radius of $${p.r}\text{ cm}$.`,
      num(() => 'Find the ion speed.', 'm/s', p => p.E * 1e3 / p.B, () => [T`$v=E/B$`], p => T`$v = ${sci(p.E * 1e3 / p.B)}\text{ m/s}$`),
      num(() => 'Find the ion mass.', 'kg', p => E0 * p.B * p.r / 100 / (p.E * 1e3 / p.B), () => [T`$m = qBr/v$`], p => T`$m = ${sci(E0 * p.B * p.r / 100 / (p.E * 1e3 / p.B))}\text{ kg}$`)),
    q('helix', 'A helical path', { a: { choices: [2, 3, 5] }, b: { choices: [1, 4, 6] }, B: { choices: [0.1, 0.2] } },
      p => T`A proton in a $${p.B}\text{ T}$ field has velocity $${p.a}\times10^5\text{ m/s}$ perpendicular to the field and $${p.b}\times10^5\text{ m/s}$ parallel to it.`,
      num(() => 'Find the radius of the helix.', 'cm', p => MP * p.a * 1e5 / (E0 * p.B) * 100, () => ['Only the perpendicular part goes in a circle.'], p => T`$r = mv_\perp/qB = ${sci(MP * p.a * 1e5 / (E0 * p.B) * 100)}\text{ cm}$`),
      num(() => 'Find the pitch, the distance advanced in one turn.', 'cm', p => p.b * 1e5 * 2 * Math.PI * MP / (E0 * p.B) * 100, () => [T`$T = 2\pi m/qB$`], p => T`$d = v_\parallel T = ${sci(p.b * 1e5 * 2 * Math.PI * MP / (E0 * p.B) * 100)}\text{ cm}$`)),
    q('selector_deflection', 'Too fast or too slow', { s: { choices: ['faster', 'slower'] } },
      p => `In a velocity selector, a positive ion moves to the right (+x), the magnetic field points into the page (−z), and the electric field points down (−y). This ion is ${p.s} than E/B.`,
      mcq(() => 'Which way does it curve?', p => directions(p.s === 'faster' ? 'up (+y)' : 'down (−y)', 'Compare the sizes of the electric and magnetic forces.'),
        () => ['The magnetic force grows with speed. The electric force does not.'], () => 'The magnetic force is up and wins only when the ion is fast.')),
    q('force_facts', 'What can each field do?', { c: { choices: ['proton', 'electron'] } },
      p => `Consider ${p.c === 'electron' ? 'an electron' : 'a proton'} in uniform, steady fields.`,
      part('select', 'Which statements are true?', { items: () => [
        { text: 'A magnetic field exerts no force on it when it is at rest', correct: true },
        { text: 'A magnetic field exerts no force when it moves parallel to the field', correct: true },
        { text: 'An electric field can change its speed', correct: true },
        { text: 'A magnetic field can change its speed', correct: false, why: 'The magnetic force is perpendicular to the velocity.' },
        { text: 'The magnetic force points along the magnetic field', correct: false, why: 'It is perpendicular to both the velocity and the field.' }
      ] }, [T`Use $q\vec E + q\vec v\times\vec B$.`], 'Only the electric field can do work on a charge.')));

  /* ---------- 12.4 Force on wires ---------- */
  add(4,
    q('wire_force', 'Force on a straight wire', { I: { min: 2, max: 9, decimals: 1 }, L: { choices: [0.2, 0.5, 1.5] }, B: { choices: [0.1, 0.3, 0.6] }, th: { choices: [30, 60, 90] } },
      p => T`A $${p.L}\text{ m}$ wire carries $${p.I}\text{ A}$ at $${p.th}^\circ$ to a $${p.B}\text{ T}$ field.`,
      num(() => 'Find the force on the wire.', 'N', p => p.I * p.L * p.B * Math.sin(p.th * Math.PI / 180), () => [T`$F = ILB\sin\theta$`], p => T`$F = ${sci(p.I * p.L * p.B * Math.sin(p.th * Math.PI / 180))}\text{ N}$`)),
    q('wire_direction', 'Which way is the wire pushed?', { k: pair },
      p => `A wire carries current ${PAIRS[p.k][0]} in a magnetic field pointing ${PAIRS[p.k][1]}.`,
      mcq(() => 'Which way is the force on the wire?', p => directions(name(cross(DIR[PAIRS[p.k][0]], DIR[PAIRS[p.k][1]])), 'Use the right-hand rule with the current direction.'),
        () => [T`$\vec F = I\vec L\times\vec B$`], () => T`Curl from the current toward $\vec B$.`)),
    q('parallel_wires', 'Two parallel wires', { a: { choices: [2, 5, 10] }, b: { choices: [3, 8] }, d: { choices: [2, 4, 5] }, s: { choices: ['the same direction', 'opposite directions'] } },
      p => T`Long wires $${p.d}\text{ cm}$ apart carry $${p.a}\text{ A}$ and $${p.b}\text{ A}$` + ` in ${p.s}.`,
      num(() => 'Find the force per unit length.', 'N/m', p => MU0 * p.a * p.b / (2 * Math.PI * p.d / 100), () => [T`$F/L = \dfrac{\mu_0 I_1I_2}{2\pi d}$`], p => T`$F/L = ${sci(MU0 * p.a * p.b / (2 * Math.PI * p.d / 100))}\text{ N/m}$`),
      mcq(() => 'Do the wires attract or repel?', p => pick([p.s === 'the same direction' ? 'Attract' : 'Repel'], [p.s === 'the same direction' ? 'Repel' : 'Attract', 'Find the field of one wire at the other, then use the right-hand rule.'], ['Neither', 'Each wire sits in the field of the other.']),
        () => ['Currents behave the opposite way from like charges.'], () => 'Parallel currents attract and antiparallel currents repel.')),
    q('curved_wire', 'A bent wire', { n: { choices: [1, 2, 3] } },
      p => T`A semicircular wire of radius $${p.n === 1 ? '' : p.n}R$ carries current $I$ in a uniform field $B$ perpendicular to its plane.`,
      sym(() => 'Derive the magnitude of the net force on the semicircle.', ['I', 'R', 'B'], (v, p) => 2 * p.n * v.I * v.R * v.B, () => ['Components along the diameter cancel.', 'The force equals that on a straight wire joining the ends.'], p => T`$F = IB(2\cdot ${p.n}R) = ${2 * p.n}IRB$`)),
    q('levitate', 'A floating wire', { m: { choices: [5, 10, 20, 30] }, B: { choices: [0.2, 0.4, 0.5] } },
      p => T`A horizontal wire with mass per length $${p.m}\text{ g/m}$ sits in a horizontal $${p.B}\text{ T}$ field perpendicular to it.`,
      num(() => 'What current lets the magnetic force support its weight?', 'A', p => p.m / 1000 * 9.8 / p.B, () => [T`$IB = (m/L)g$`], p => T`$I = ${sci(p.m / 1000 * 9.8 / p.B)}\text{ A}$`)));

  /* ---------- 12.5 Torque on loops ---------- */
  const loop = { N: { choices: [10, 50, 100] }, I: { choices: [0.5, 2, 3] }, A: { choices: [20, 50, 80] }, B: { choices: [0.2, 0.5] }, th: { choices: [30, 60, 90] } };
  add(5,
    q('loop_torque', 'Torque on a coil', loop,
      p => T`A coil of $${p.N}$ turns and area $${p.A}\text{ cm}^2$ carries $${p.I}\text{ A}$ in a $${p.B}\text{ T}$ field. Its normal is at $${p.th}^\circ$ to the field.`,
      num(() => 'Find the magnetic dipole moment.', 'A·m²', p => p.N * p.I * p.A * 1e-4, () => [T`$\mu = NIA$`], p => T`$\mu = ${sci(p.N * p.I * p.A * 1e-4)}\text{ A}\cdot\text{m}^2$`),
      num(() => 'Find the torque on the coil.', 'N·m', p => p.N * p.I * p.A * 1e-4 * p.B * Math.sin(p.th * Math.PI / 180), () => [T`$\tau = \mu B\sin\theta$`], p => T`$\tau = ${sci(p.N * p.I * p.A * 1e-4 * p.B * Math.sin(p.th * Math.PI / 180))}\text{ N}\cdot\text{m}$`)),
    q('rotate_work', 'Work to turn a coil', { th: { choices: [60, 90, 180] } },
      p => T`A coil of $N$ turns, area $A$ and current $I$ starts aligned with a field $B$. It is slowly turned through $${p.th}^\circ$.`,
      sym(() => 'Derive the work you do.', ['N', 'I', 'A', 'B'], (v, p) => v.N * v.I * v.A * v.B * (1 - Math.cos(p.th * Math.PI / 180)), () => [T`$U = -\mu B\cos\theta$`], p => T`$W = \Delta U = NIAB(1-\cos ${p.th}^\circ)$`)),
    q('torque_graph', 'Torque against angle', { t: { choices: [2, 4, 6] } },
      p => T`The largest torque on a certain loop is $${p.t}\text{ mN}\cdot\text{m}$. The angle $\theta$ is between its normal and the field.`,
      graphs(() => T`Which graph shows torque magnitude against $\theta$?`, p => ({ xLabel: 'θ (degrees)', yLabel: 'τ (mN·m)', xRange: [0, 180], yRange: [0, 1.3 * p.t] }),
        p => [{ fn: a => p.t * Math.sin(a * Math.PI / 180), correct: true }, { fn: a => p.t * Math.abs(Math.cos(a * Math.PI / 180)), why: 'That would give maximum torque when already aligned.' }, { fn: a => p.t * a / 180, why: 'Torque does not rise steadily with angle.' }, { fn: () => p.t, why: 'Torque depends on orientation.' }],
        () => [T`$\tau = \mu B\sin\theta$`], () => T`Zero when aligned or opposed, largest at $90^\circ$.`)),
    q('torque_sketch', 'Sketch: torque on a loop', { s: { choices: ['loop', 'coil', 'compass needle'] } },
      p => T`A ${p.s} in a uniform field has maximum torque $\tau_0$. The angle $\theta$ is between its dipole moment and the field.`,
      part('sketch', 'Sketch the torque magnitude against the angle.', {
        axes: () => ({ xLabel: 'θ', yLabel: 'τ', xTicks: ['0°', '90°', '180°'], levels: levels([0, '0'], [0.5, 'τ₀/2'], [1, 'τ₀']) }),
        answer: () => [[0, 2, 1], [2, 0, 2]]
      }, [T`$\tau = \tau_0\sin\theta$`], 'It rises to a rounded peak at 90° and falls back to zero.')),
    q('equilibrium', 'Stable or unstable', { s: { choices: ['stable', 'unstable'] } },
      p => `A current loop in a uniform field is in ${p.s} equilibrium.`,
      mcq(() => 'How is its dipole moment oriented?', p => pick([p.s === 'stable' ? 'Parallel to the field' : 'Antiparallel to the field'], [p.s === 'stable' ? 'Antiparallel to the field' : 'Parallel to the field', 'Compare the potential energies.'], ['Perpendicular to the field', 'The torque is largest there, so it is not in equilibrium.']),
        () => [T`$U = -\vec\mu\cdot\vec B$`], () => 'Lowest energy is stable and highest is unstable.')));

  /* ---------- 12.6 Biot-Savart ---------- */
  const ARCS = { semicircle: 1 / 2, 'quarter circle': 1 / 4, 'three-quarter circle': 3 / 4 };
  add(6,
    q('loop_center', 'Center of a coil', { N: { choices: [1, 20, 50, 100] }, I: { min: 1, max: 6, decimals: 1 }, R: { choices: [4, 5, 10] } },
      p => T`A flat circular coil of $${p.N}$ turn${p.N > 1 ? 's' : ''} and radius $${p.R}\text{ cm}$ carries $${p.I}\text{ A}$.`,
      num(() => 'Find the field at its center.', 'T', p => MU0 * p.N * p.I / (2 * p.R / 100), () => [T`$B = \mu_0 NI/(2R)$`], p => T`$B = ${sci(MU0 * p.N * p.I / (2 * p.R / 100))}\text{ T}$`)),
    q('arc_field', 'Center of an arc', { s: { choices: Object.keys(ARCS) } },
      p => T`A wire bent into a ${p.s} of radius $R$ carries current $I$. Its straight leads point directly toward or away from the center.`,
      sym(() => T`Derive the field at the center. Type <code>mu0</code>.`, ['mu0', 'I', 'R'], (v, p) => v.mu0 * v.I * ARCS[p.s] / (2 * v.R), () => ['The radial leads contribute nothing.', 'Take the matching fraction of a full loop.'], p => T`A full loop gives $\mu_0I/2R$. Multiply by $${ARCS[p.s]}$.`)),
    q('loop_axis', 'On the axis of a loop', { n: { choices: [1, 2, 3] } },
      () => T`A circular loop of radius $R$ carries current $I$.`,
      sym(p => T`Derive the field on its axis at $x = ${p.n === 1 ? '' : p.n}R$. Type <code>mu0</code>.`, ['mu0', 'I', 'R'], (v, p) => v.mu0 * v.I / (2 * v.R * (1 + p.n ** 2) ** 1.5), () => [T`$B = \dfrac{\mu_0IR^2}{2(R^2+x^2)^{3/2}}$`], p => T`$B = \dfrac{\mu_0 I}{2R(${1 + p.n ** 2})^{3/2}}$`)),
    q('segment_field', 'A finite wire', { n: { choices: [1, 2, 3] } },
      p => T`A straight wire of length $${2 * p.n}a$ carries current $I$. Point $P$ is a distance $a$ from its midpoint, on the perpendicular bisector.`,
      sym(() => T`Derive the field at $P$. Type <code>mu0</code>.`, ['mu0', 'I', 'a'], (v, p) => v.mu0 * v.I * p.n / (2 * Math.PI * v.a * Math.sqrt(p.n ** 2 + 1)), p => [T`$B = \dfrac{\mu_0I}{4\pi}\displaystyle\int\dfrac{a\,dx}{(x^2+a^2)^{3/2}}$`, T`Integrate from $-${p.n}a$ to $${p.n}a$.`], p => T`$B = \dfrac{\mu_0I}{2\pi a}\cdot\dfrac{${p.n}}{\sqrt{${p.n ** 2 + 1}}}$`)),
    q('wire_field_direction', 'Field beside a wire', { k: pair },
      p => `A long wire carries current ${PAIRS[p.k][0]}. Point P lies ${PAIRS[p.k][1]} from the wire.`,
      mcq(() => 'Which way is the magnetic field at P?', p => directions(name(cross(DIR[PAIRS[p.k][0]], DIR[PAIRS[p.k][1]])), T`Use $I\,d\vec l\times\hat r$, where $\hat r$ points from the wire to P.`), () => ['Point your right thumb along the current. Your fingers circle like the field.'], () => T`The field is along $d\vec l\times\hat r$.`)));

  /* ---------- 12.7 Ampère's law ---------- */
  add(7,
    q('solenoid', 'Inside a solenoid', { N: { choices: [200, 500, 1000] }, L: { choices: [20, 25, 40] }, I: { min: 1, max: 5, decimals: 1 } },
      p => T`A long solenoid has $${p.N}$ turns over $${p.L}\text{ cm}$ and carries $${p.I}\text{ A}$.`,
      num(() => 'Find the field inside.', 'T', p => MU0 * p.N / (p.L / 100) * p.I, () => [T`$B = \mu_0 nI$, with $n$ in turns per meter.`], p => T`$B = ${sci(MU0 * p.N / (p.L / 100) * p.I)}\text{ T}$`)),
    q('toroid', 'Inside a toroid', { N: { choices: [300, 600] }, I: { choices: [2, 4, 5] }, r: { choices: [8, 10, 15] } },
      p => T`A toroid with $${p.N}$ turns carries $${p.I}\text{ A}$.`,
      num(p => T`Find the field inside the windings at radius $${p.r}\text{ cm}$.`, 'T', p => MU0 * p.N * p.I / (2 * Math.PI * p.r / 100), () => [T`$B(2\pi r) = \mu_0 NI$`], p => T`$B = ${sci(MU0 * p.N * p.I / (2 * Math.PI * p.r / 100))}\text{ T}$`)),
    q('thick_wire_sketch', 'Sketch: a thick wire', { R: { choices: ['R', 'a', 'b'] } },
      p => T`A long solid wire of radius $${p.R}$ carries current spread uniformly over its cross-section. $B_0$ is the field at its surface.`,
      part('sketch', 'Sketch the field against distance from the axis.', {
        axes: p => ({ xLabel: 'r', yLabel: 'B', xTicks: ['0', p.R, '2' + p.R, '3' + p.R], levels: levels([0, '0'], [1 / 3, 'B₀/3'], [1 / 2, 'B₀/2'], [1, 'B₀']) }),
        answer: () => [[0, 3, 0], [3, 2, 1], [2, 1, 1]]
      }, ['Inside, the enclosed current grows as $r^2$.'], 'Linear inside, then $1/r$ outside.')),
    q('inside_wire', 'Inside a wire', { n: { choices: [2, 3, 4] } },
      () => T`A solid wire of radius $R$ carries current $I$ uniformly.`,
      sym(p => T`Derive the field at $r = R/${p.n}$. Type <code>mu0</code>.`, ['mu0', 'I', 'R'], (v, p) => v.mu0 * v.I / (2 * Math.PI * v.R * p.n), () => [T`$I_{enc} = I\,r^2/R^2$`], p => T`$B = \dfrac{\mu_0Ir}{2\pi R^2} = \dfrac{\mu_0I}{${2 * p.n}\pi R}$`)),
    q('amperian_loop', 'Choosing a loop', { s: { choices: ['long straight wire', 'long solenoid', 'toroid'] } },
      p => `You want the magnetic field of a ${p.s}.`,
      mcq(() => "Which Amperian loop makes Ampère's law easy to use?", p => {
        const all = { 'long straight wire': 'A circle centered on the wire, in a plane perpendicular to it', 'long solenoid': 'A rectangle with one side inside, parallel to the axis, and the opposite side outside', toroid: 'A circle through the inside of the windings, sharing the toroid’s axis' };
        return Object.entries(all).map(([source, text]) => source === p.s ? { text, correct: true } : { text, why: 'That loop does not match this symmetry.' });
      }, () => [T`You want $B$ constant along the loop, or $\vec B\cdot d\vec l = 0$.`], () => 'Follow the field lines where the field is wanted.')));

  /* ---------- 12.8 Biot-Savart and Ampère practice ---------- */
  add(8,
    q('two_wire_field', 'Field between two wires', { a: { choices: [8, 10, 12] }, b: { choices: [2, 4, 6] }, d: { choices: [4, 10, 20] }, s: { choices: ['the same direction', 'opposite directions'] } },
      p => T`Parallel wires $${p.d}\text{ cm}$ apart carry $${p.a}\text{ A}$ and $${p.b}\text{ A}$` + ` in ${p.s}.`,
      num(() => 'Find the field magnitude midway between them.', 'T', p => MU0 / (2 * Math.PI * p.d / 200) * (p.s === 'the same direction' ? p.a - p.b : p.a + p.b), () => ['Find each direction at the midpoint before adding.'], p => T`$B = ${sci(MU0 / (2 * Math.PI * p.d / 200) * (p.s === 'the same direction' ? p.a - p.b : p.a + p.b))}\text{ T}$`)),
    q('coax', 'Coaxial cable', { I: { choices: [3, 5, 8] }, r: { choices: [2, 4] } },
      p => T`A coaxial cable carries $${p.I}\text{ A}$ along its inner wire and $${p.I}\text{ A}$ back along its thin outer shell.`,
      num(p => T`Find the field between them at $r = ${p.r}\text{ mm}$.`, 'T', p => MU0 * p.I / (2 * Math.PI * p.r / 1000), () => ['Only the inner current is enclosed.'], p => T`$B = ${sci(MU0 * p.I / (2 * Math.PI * p.r / 1000))}\text{ T}$`),
      num(() => 'Find the field outside the whole cable.', 'T', () => 0, () => ['What is the net enclosed current?'], () => 'The two currents cancel.')),
    q('nonuniform_current', 'Nonuniform current', { n: { choices: [1, 2, 3] } },
      () => T`A wire of radius $R$ has current density $J = cr$.`,
      sym(p => T`Derive the field at $r = R${p.n === 1 ? '' : '/' + p.n}$. Type <code>mu0</code>.`, ['mu0', 'c', 'R'], (v, p) => v.mu0 * v.c * v.R ** 2 / (3 * p.n ** 2), () => [T`$I_{enc} = \int_0^r cr'\,2\pi r'\,dr'$`], p => T`$B = \dfrac{\mu_0cr^2}{3} = \dfrac{\mu_0cR^2}{${3 * p.n ** 2}}$`)),
    q('rank_loops', 'Rank the loops', { I: { choices: [1, 2, 5] } },
      p => T`Four closed loops enclose different wires. $I = ${p.I}\text{ A}$.`,
      part('rank', T`Rank $\left|\oint\vec B\cdot d\vec l\right|$.`, { items: () => [
        { text: 'Encloses $I$ out of the page', value: 1 }, { text: 'Encloses $2I$ out and $I$ into the page', value: 1 },
        { text: 'Encloses $3I$ into the page', value: 3 }, { text: 'Encloses $I$ out and $I$ into the page', value: 0 }
      ] }, ['Only the net enclosed current matters.'], T`$\oint\vec B\cdot d\vec l = \mu_0 I_{net}$.`)),
    q('solenoid_lab', 'Turns from data', { n: { choices: [800, 1200, 2000] }, seed: { choices: [1, 2, 3] } },
      () => 'A probe inside a long solenoid records the field at several currents.',
      part('linearize', 'Plot the data as a straight line and fit it.', {
        columns: () => ['I (A)', 'B (mT)'],
        data: p => [0.5, 1, 1.5, 2, 2.5].map((I, i) => [I, Number(noisy(MU0 * p.n * I * 1000, p.seed, i).toPrecision(3))]),
        accept: [[0, 0]],
        x: () => [{ label: 'I (A)', f: r => r[0] }, { label: 'I² (A²)', f: r => r[0] ** 2 }, { label: '1/I (1/A)', f: r => 1 / r[0] }],
        y: () => [{ label: 'B (mT)', f: r => r[1] }]
      }, [T`$B = \mu_0 nI$`], T`$B$ against $I$ has slope $\mu_0 n$.`),
      num(() => 'Find the number of turns per meter.', 'turns/m', p => p.n, () => [T`$n = \text{slope}/\mu_0$, with the slope converted to T/A.`], p => T`$n \approx ${p.n}\text{ turns/m}$`, 0.08)),
    q('probe_design', 'Testing a wire’s field', { I: { choices: [5, 10] } },
      p => T`You want to test whether the field around a long wire carrying $${p.I}\text{ A}$ falls as $1/r$.`,
      part('order', 'Put the procedure in order.', { items: () => [
        'With the current off, record the probe reading to get the background field',
        'Turn on the current and keep it constant',
        'Record the field at several measured distances, with the probe in the same orientation',
        'Subtract the background reading from each value',
        'Plot the corrected field against 1/r and check for a straight line'
      ] }, ['You need the background before you can remove it.'], 'Measure the background, take data, correct it, then linearize.'),
      part('written', 'Explain why the background reading matters and how the plot tests the claim.', { checklist: () => [
        'Earth’s field and nearby objects add to the reading',
        'Removing that offset isolates the field of the wire',
        'A straight line through the origin against 1/r supports the claim'
      ] }, [], 'A systematic offset would bend or shift the line.')));

  /* ---------- 12.9 Hall effect ---------- */
  add(9,
    q('hall_voltage', 'Hall voltage', { I: { choices: [2, 5, 10] }, B: { choices: [0.5, 1, 1.5] }, t: { choices: [0.1, 0.2, 0.5] } },
      p => T`A copper strip $${p.t}\text{ mm}$ thick carries $${p.I}\text{ A}$ in a perpendicular $${p.B}\text{ T}$ field. $n = 8.5\times10^{28}\text{ m}^{-3}$.`,
      num(() => 'Find the Hall voltage.', 'µV', p => p.I * p.B / (8.5e28 * E0 * p.t / 1000) * 1e6, () => [T`$V_H = \dfrac{IB}{net}$, where $t$ is the thickness along $B$.`], p => T`$V_H = ${sci(p.I * p.B / (8.5e28 * E0 * p.t / 1000) * 1e6)}\ \mu\text{V}$`)),
    q('hall_sign', 'Sign of the carriers', { c: { choices: ['positive', 'negative'] } },
      p => `A strip carries current to the right (+x) in a field pointing out of the page (+z). Its charge carriers are ${p.c}.`,
      mcq(() => 'Which edge is at the higher potential?', p => pick([p.c === 'positive' ? 'The bottom edge' : 'The top edge'], [p.c === 'positive' ? 'The top edge' : 'The bottom edge', 'Both kinds of carrier are pushed to the same edge. What charge do they bring?'], ['Neither edge', 'The magnetic force pushes carriers sideways.']),
        () => ['First find which way the carriers drift, then the force on them.'], () => 'Either sign of carrier is pushed downward, so the bottom edge takes that sign.')),
    q('hall_speed', 'Drift speed from Hall voltage', { V: { choices: [2, 4, 6] }, w: { choices: [1, 2, 4] }, B: { choices: [0.5, 1] } },
      p => T`A strip $${p.w}\text{ cm}$ wide in a $${p.B}\text{ T}$ field shows a Hall voltage of $${p.V}\ \mu\text{V}$.`,
      num(() => 'Find the drift speed.', 'm/s', p => p.V * 1e-6 / (p.B * p.w / 100), () => [T`In equilibrium $E = vB$ and $V = Ew$.`], p => T`$v_d = V_H/(Bw) = ${sci(p.V * 1e-6 / (p.B * p.w / 100))}\text{ m/s}$`)),
    q('hall_density', 'Carrier density', { n: { choices: [1, 2] } },
      p => T`A strip of thickness $t$ carries current $I$ in a perpendicular field $B$, giving Hall voltage $V$. Each carrier has charge $${p.n === 1 ? '' : p.n}e$.`,
      sym(() => T`Derive the carrier density. Type <code>e1</code> for the elementary charge $e$.`, ['I', 'B', 't', 'V', 'e1'], (v, p) => v.I * v.B / (p.n * v.e1 * v.t * v.V), () => [T`$V = IB/(nqt)$`], p => T`$n = \dfrac{IB}{${p.n === 1 ? '' : p.n}etV}$`)));

  /* ---------- lesson notes ---------- */
  const note = (idea, equations, example) => ({ idea, equations, example });
  Object.assign(NOTES, {
    unit5_lesson1: note('A magnetic field pushes only on moving charge, at right angles to both the velocity and the field. It never does work.', [T`$\vec F = q\vec v\times\vec B$`, T`$F = |q|vB\sin\theta$`], T`A proton moving right in a field into the page is pushed up.`),
    unit5_lesson2: note('Perpendicular motion in a uniform field is circular. Crossed electric and magnetic fields pass only one speed straight through.', [T`$r = \dfrac{mv}{qB}$`, T`$T = \dfrac{2\pi m}{qB}$`, T`$v = E/B$`], T`Doubling the speed doubles the radius but leaves the period alone.`),
    unit5_lesson3: note('Split the velocity into parts: perpendicular gives the circle, parallel carries it along, making a helix.', [T`$q\vec E + q\vec v\times\vec B$`, T`Pitch $= v_\parallel T$`], T`A mass spectrometer selects a speed, then reads mass from the radius.`),
    unit5_lesson4: note('A current is moving charge, so wires feel magnetic forces too.', [T`$\vec F = \displaystyle\int I\,d\vec l\times\vec B$`, T`$\dfrac{F}{L} = \dfrac{\mu_0I_1I_2}{2\pi d}$`], T`Parallel currents attract.`),
    unit5_lesson5: note('A current loop is a magnetic dipole. A field twists it toward alignment.', [T`$\vec\mu = NI\vec A$`, T`$\vec\tau = \vec\mu\times\vec B$`, T`$U = -\vec\mu\cdot\vec B$`], T`Torque is largest when the loop's normal is perpendicular to the field.`),
    unit5_lesson6: note('Add the field of each small piece of current. Pieces aimed straight at the point contribute nothing.', [T`$d\vec B = \dfrac{\mu_0}{4\pi}\dfrac{I\,d\vec l\times\hat r}{r^2}$`, T`Loop center: $B = \mu_0I/2R$`], T`A semicircle gives half a loop's field: $\mu_0I/4R$.`),
    unit5_lesson7: note("The line integral of the field around a closed loop depends only on the current passing through it.", [T`$\displaystyle\oint\vec B\cdot d\vec l = \mu_0I_{enc}$`, T`Solenoid: $B = \mu_0nI$`], T`Long wire: $B(2\pi r) = \mu_0I$.`),
    unit5_lesson8: note("Use Ampère's law when there is high symmetry, and Biot-Savart otherwise. Fields from several currents add as vectors.", [T`$I_{enc} = \displaystyle\int J\,dA$`, T`Long wire: $B = \dfrac{\mu_0I}{2\pi r}$`], T`Midway between equal currents in the same direction, $B = 0$.`),
    unit5_lesson9: note('Moving carriers in a field drift to one side until the sideways electric force balances the magnetic force.', [T`$E_H = v_dB$`, T`$V_H = \dfrac{IB}{nqt}$`], T`The sign of the Hall voltage reveals the sign of the carriers.`)
  });
})();
