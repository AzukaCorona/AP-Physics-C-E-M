/* Unit 8: lesson notes and questions. Loaded after questions.js (uses K, EPS0, sci).
   T is String.raw, so TeX backslashes don't need doubling. */
(() => {
  const T = String.raw;
  const E0 = 1.602e-19, ME = 9.109e-31, MP = 1.673e-27;
  const dec = x => Number(x.toPrecision(3));

  const num = (prompt, unit, answer, hints, explain) => ({ type: 'numeric', prompt, unit, answer, hints, explain });
  const sym = (prompt, vars, answer, hints, explain) => ({ type: 'symbolic', prompt, vars, answer, hints, explain });
  const mcq = (prompt, options, hints, explain) => ({ type: 'mcq', prompt, options, hints, explain });
  const q = (id, title, params, stem, ...parts) => ({ id, title, params, stem, parts });
  const add = (lesson, ...list) => QUESTIONS['unit1_lesson' + lesson] = list;

  /* ---------- 8.1 Charge and matter ---------- */
  add(1,
    q('electron_count', 'Counting electrons', { Q: { min: 2, max: 9, decimals: 1 } },
      p => T`A neutral object ends up with a charge of $+${p.Q}\text{ nC}$.`,
      num(() => 'How many electrons were removed from it?', 'electrons', p => p.Q * 1e-9 / E0,
        () => [T`Charge is quantized: $Q = Ne$.`, T`$e = 1.60\times10^{-19}\text{ C}$`],
        p => T`$N = Q/e = ${sci(p.Q * 1e-9 / E0)}$`)),
    q('touching_spheres', 'Touching spheres', { a: { choices: [6, 8, 10, 12] }, b: { choices: [-2, -4] } },
      p => T`Identical conducting spheres carry $q_A=+${p.a}\ \mu\text{C}$ and $q_B=${p.b}\ \mu\text{C}$. A third identical sphere $C$ is neutral.`,
      num(() => '$A$ touches $B$, and they are separated. What is the charge on $A$?', 'µC', p => (p.a + p.b) / 2,
        () => ['Total charge is conserved.', 'Identical spheres share it equally.'],
        p => T`$q = \dfrac{${p.a} + (${p.b})}{2} = ${(p.a + p.b) / 2}\ \mu\text{C}$`),
      num(() => '$A$ then touches $C$, and they are separated. What is the charge on $A$ now?', 'µC', p => (p.a + p.b) / 4,
        () => ['Repeat the sharing, with $C$ starting at zero.'],
        p => T`Half of $${(p.a + p.b) / 2}\ \mu\text{C}$ is $${(p.a + p.b) / 4}\ \mu\text{C}$.`)),
    q('induction', 'Charging by induction', { s: { choices: ['positive', 'negative'] } },
      p => `A ${p.s} rod is held near a neutral metal sphere. The sphere is grounded, the ground wire is removed, and then the rod is taken away.`,
      mcq(() => 'What charge is left on the sphere?', p => [
        { text: p.s === 'positive' ? 'Negative' : 'Positive', correct: true },
        { text: p.s === 'positive' ? 'Positive' : 'Negative', why: 'Induction leaves the sign opposite to the rod.' },
        { text: 'Zero', why: 'Charge moved through the ground wire and was trapped when the wire was removed.' }
      ], () => ['Which charges does the rod attract from the ground, or push into it?'],
        () => 'Charge flows through the ground to oppose the rod, and is trapped when the wire is removed first.')),
    q('polarization', 'A neutral insulator', { s: { choices: ['positively', 'negatively'] } },
      p => `A ${p.s} charged rod is brought near a small neutral scrap of paper.`,
      mcq(() => 'What happens to the paper, and why?', () => [
        { text: 'It is attracted, because polarization puts opposite charge closer to the rod', correct: true },
        { text: 'It is repelled, because it picks up the same charge as the rod', why: 'Nothing has touched, so no charge was transferred.' },
        { text: 'Nothing, because its net charge is zero', why: 'Net charge is zero, but the charge can shift within its molecules.' },
        { text: 'It is attracted, because electrons jump from the rod to the paper', why: 'The effect happens without any charge transfer.' }
      ], () => ['Force gets weaker with distance.'],
        () => 'Molecules polarize. The nearer, opposite charge is pulled more strongly than the farther, like charge is pushed.')));

  /* ---------- 8.2 Coulomb's law scaling ---------- */
  add(2,
    q('scale_all', 'Changing everything', { a: { choices: [2, 3] }, b: { choices: [4, 5] }, n: { choices: [2, 3] } },
      p => T`Two charges exert force $F$. One charge is multiplied by $${p.a}$, the other by $${p.b}$, and the separation is <b>divided</b> by $${p.n}$.`,
      mcq(() => 'What is the new force?', p => [
        { text: `$${p.a * p.b * p.n * p.n}F$`, correct: true },
        { text: `$${p.a * p.b * p.n}F$`, why: 'The distance factor must be squared.' },
        { text: T`$\frac{${p.a * p.b}}{${p.n * p.n}}F$`, why: 'Moving the charges closer makes the force stronger.' },
        { text: `$${p.a * p.b}F$`, why: 'The separation changed too.' }
      ], () => [T`$F \propto q_1q_2/r^2$`], p => T`$F' = (${p.a})(${p.b})(${p.n})^2F = ${p.a * p.b * p.n * p.n}F$`)),
    q('new_distance', 'A new separation', { F: { min: 2, max: 9, decimals: 1 }, r1: { choices: [10, 20, 30] }, r2: { choices: [5, 15, 40, 60] } },
      p => T`Two charges exert $${p.F}\text{ N}$ on each other when $${p.r1}\text{ cm}$ apart.`,
      num(p => T`What is the force when they are $${p.r2}\text{ cm}$ apart?`, 'N', p => p.F * (p.r1 / p.r2) ** 2,
        () => ['Use a ratio. You do not need the charges.'],
        p => T`$F_2 = F_1(r_1/r_2)^2 = ${sci(p.F * (p.r1 / p.r2) ** 2)}\text{ N}$`)),
    q('force_graph', 'Force against distance', { F: { choices: [2, 4, 6, 8] }, r: { choices: [0.1, 0.2, 0.5] } },
      p => T`Two point charges exert $${p.F}\text{ N}$ on each other when $${p.r}\text{ m}$ apart.`,
      {
        type: 'graph_mcq', prompt: () => 'Which graph shows the force as a function of separation?',
        axes: p => ({ xLabel: 'r (m)', yLabel: 'F (N)', xRange: [0, dec(4 * p.r)], yRange: [0, 2 * p.F] }),
        options: p => [
          { fn: r => p.F * (p.r / r) ** 2, correct: true },
          { fn: r => p.F * p.r / r, why: 'That is $1/r$. Coulomb force goes as $1/r^2$.' },
          { fn: r => p.F * (1.25 - 0.25 * r / p.r), why: 'The force does not fall linearly.' },
          { fn: r => p.F * (r / p.r) ** 2, why: 'The force gets weaker with distance, not stronger.' }
        ],
        hints: p => [T`What should the force be at $r = ${dec(2 * p.r)}\text{ m}$?`],
        explain: p => T`Doubling $r$ cuts the force to a quarter, from $${p.F}\text{ N}$ to $${p.F / 4}\text{ N}$.`
      }),
    q('find_charge', 'Solving for the charge', { n: { choices: [2, 3, 4] } },
      p => T`Charges $q$ and $${p.n * p.n}q$, both positive, are a distance $d$ apart and exert a force $F$ on each other.`,
      sym(() => 'Derive $q$ in terms of $F$, $d$ and $k$.', ['F', 'd', 'k'], (v, p) => v.d / p.n * Math.sqrt(v.F / v.k),
        p => [T`$F = k(q)(${p.n * p.n}q)/d^2$`, 'Solve for $q^2$, then take the square root.'],
        p => T`$q = \dfrac{d}{${p.n}}\sqrt{F/k}$`)));

  /* ---------- 8.4 Fields and field lines ---------- */
  add(4,
    q('field_definition', 'Field from a test charge', { F: { min: 2, max: 9, decimals: 1 }, c: { choices: [2, 4, 5] } },
      p => T`A $+${p.c}\ \mu\text{C}$ test charge feels a force of $${p.F}\text{ mN}$.`,
      num(() => 'Find the electric field magnitude at that point.', 'N/C', p => p.F * 1e-3 / (p.c * 1e-6),
        () => [T`$E = F/q$`], p => T`$E = ${sci(p.F * 1e-3 / (p.c * 1e-6))}\text{ N/C}$`)),
    q('line_count', 'Reading field lines', { n: { choices: [8, 12, 16] } },
      p => T`In a field line diagram, $${p.n}$ lines leave charge $A$ and $4$ lines end on charge $B$.`,
      mcq(() => T`What is $q_A/q_B$?`, p => [
        { text: `$-${p.n / 4}$`, correct: true },
        { text: `$${p.n / 4}$`, why: 'Lines leave positive charge and end on negative charge.' },
        { text: T`$-\frac{1}{${p.n / 4}}$`, why: 'More lines means more charge.' },
        { text: `$-${(p.n / 4) ** 2}$`, why: 'Line number is proportional to charge, not its square.' }
      ], () => ['The number of lines is proportional to the size of the charge.'],
        p => T`$|q_A/q_B| = ${p.n}/4$, and the signs are opposite.`)),
    q('force_direction', 'Which way?', { d: { choices: ['up', 'down', 'left', 'right'] }, c: { choices: ['an electron', 'a proton'] } },
      p => `A uniform electric field points ${p.d}. You place ${p.c} in it.`,
      mcq(() => 'Which way is the force on it?', p => {
        const opposite = { up: 'down', down: 'up', left: 'right', right: 'left' };
        const right = p.c === 'a proton' ? p.d : opposite[p.d];
        return ['up', 'down', 'left', 'right'].map(x => x === right ? { text: x, correct: true }
          : { text: x, why: 'The force is along the field for positive charge and against it for negative charge.' });
      }, () => [T`$\vec F = q\vec E$. Check the sign of $q$.`], () => T`$\vec F = q\vec E$, so the sign of $q$ sets the direction.`)),
    q('particle_accel', 'Accelerating a particle', { E: { min: 2, max: 9, decimals: 1 }, c: { choices: ['electron', 'proton'] } },
      p => T`A single ${p.c} is in a uniform field of $${p.E}\times10^{3}\text{ N/C}$.`,
      num(() => 'Find the magnitude of its acceleration.', 'm/s²', p => E0 * p.E * 1e3 / (p.c === 'electron' ? ME : MP),
        p => [T`$a = eE/m$`, p.c === 'electron' ? T`$m_e = 9.11\times10^{-31}\text{ kg}$` : T`$m_p = 1.67\times10^{-27}\text{ kg}$`],
        p => T`$a = eE/m = ${sci(E0 * p.E * 1e3 / (p.c === 'electron' ? ME : MP))}\text{ m/s}^2$`)));

  /* ---------- 8.5 Point charge fields ---------- */
  add(5,
    q('point_field', 'Field of a point charge', { c: { min: 2, max: 9, decimals: 1 }, r: { choices: [0.2, 0.3, 0.5] } },
      p => T`A $+${p.c}\text{ nC}$ point charge is isolated in space.`,
      num(p => T`Find the field magnitude $${p.r}\text{ m}$ away.`, 'N/C', p => K * p.c * 1e-9 / p.r ** 2,
        () => [T`$E = kq/r^2$`], p => T`$E = ${sci(K * p.c * 1e-9 / p.r ** 2)}\text{ N/C}$`)),
    q('zero_field', 'Where the field vanishes', { n: { choices: [2, 3, 4] }, d: { choices: [30, 60, 90, 120] } },
      p => T`A charge $+q$ is at $x=0$ and a charge $+${p.n * p.n}q$ is at $x=${p.d}\text{ cm}$.`,
      num(() => 'At what $x$ between them is the field zero?', 'cm', p => p.d / (1 + p.n),
        p => [T`Set $\dfrac{kq}{x^2} = \dfrac{k(${p.n * p.n}q)}{(${p.d}-x)^2}$.`, 'Take the square root of both sides.'],
        p => T`$${p.d} - x = ${p.n}x \Rightarrow x = ${dec(p.d / (1 + p.n))}\text{ cm}$`)),
    q('opposite_midpoint', 'Between opposite charges', { a: { choices: [1, 2, 3, 4] } },
      p => T`Charges $+q$ and $-${p.a === 1 ? '' : p.a}q$ are a distance $d$ apart.`,
      sym(() => 'Derive the field magnitude at the midpoint in terms of $k$, $q$ and $d$.', ['k', 'q', 'd'], (v, p) => 4 * (1 + p.a) * v.k * v.q / v.d ** 2,
        () => ['Both fields point toward the negative charge, so they add.', 'Each distance is $d/2$.'],
        p => T`$E = \dfrac{k(q + ${p.a}q)}{(d/2)^2} = \dfrac{${4 * (1 + p.a)}kq}{d^2}$`)),
    q('perpendicular_fields', 'Fields at right angles', { c: { min: 2, max: 9, decimals: 1 }, a: { choices: [0.2, 0.3, 0.5] } },
      p => T`Two $+${p.c}\text{ nC}$ charges sit at $(${p.a}\text{ m}, 0)$ and $(0, ${p.a}\text{ m})$.`,
      num(() => 'Find the field magnitude at the origin.', 'N/C', p => Math.SQRT2 * K * p.c * 1e-9 / p.a ** 2,
        () => ['Add the two fields as vectors.', 'They are equal and perpendicular.'],
        p => T`$E = \sqrt2\,kq/a^2 = ${sci(Math.SQRT2 * K * p.c * 1e-9 / p.a ** 2)}\text{ N/C}$`)));

  /* ---------- 8.6 Continuous distributions ---------- */
  add(6,
    q('rod_charge', 'Charge on a nonuniform rod', { b: { min: 2, max: 9, decimals: 1 }, L: { choices: [0.5, 2, 3] } },
      p => T`A rod from $x=0$ to $x=${p.L}\text{ m}$ has linear charge density $\lambda = bx$, with $b=${p.b}\text{ nC/m}^2$.`,
      num(() => 'Find the total charge on the rod.', 'nC', p => p.b * p.L ** 2 / 2,
        () => [T`$dq = \lambda\,dx$`, T`$Q = \int_0^L bx\,dx$`], p => T`$Q = \tfrac12 bL^2 = ${dec(p.b * p.L ** 2 / 2)}\text{ nC}$`)),
    q('ring', 'On the axis of a ring', { n: { choices: [1, 2, 3] } },
      () => T`A thin ring of radius $R$ carries charge $+Q$ spread uniformly.`,
      sym(p => T`Derive the field on the axis at a distance $x = ${p.n === 1 ? '' : p.n}R$ from the center.`, ['k', 'Q', 'R'],
        (v, p) => v.k * v.Q * p.n / ((p.n ** 2 + 1) ** 1.5 * v.R ** 2),
        () => ['Components perpendicular to the axis cancel.', T`$E = \dfrac{kQx}{(x^2+R^2)^{3/2}}$`],
        p => T`$E = \dfrac{kQ(${p.n}R)}{(${p.n ** 2 + 1}R^2)^{3/2}}$`),
      {
        type: 'graph_mcq', prompt: () => 'Which graph shows the field along the axis against $x/R$?',
        axes: () => ({ xLabel: 'x / R', yLabel: 'E / (kQ/R²)', xRange: [0, 4], yRange: [0, 1.2] }),
        options: () => [
          { fn: x => x / (x * x + 1) ** 1.5, correct: true },
          { fn: x => 1 / (x * x), why: 'That is a point charge. At the center of a ring the field is zero.' },
          { fn: x => 1 / (x * x + 1), why: 'This ignores that only the axial components survive.' },
          { fn: x => x, why: 'The field must fall off far from the ring.' }
        ],
        hints: () => ['Check the center and very far away.'],
        explain: () => 'The field is zero at the center, peaks, then falls like a point charge.'
      }),
    q('arc', 'Field at the center of an arc', { s: { choices: ['semicircle', 'quarter circle'] } },
      p => T`A thin ${p.s} of radius $R$ has uniform linear charge density $\lambda$.`,
      sym(() => T`Derive the field magnitude at its center of curvature. Type <code>lambda</code> for $\lambda$.`, ['k', 'lambda', 'R'],
        (v, p) => (p.s === 'semicircle' ? 2 : Math.SQRT2) * v.k * v.lambda / v.R,
        () => [T`$dq = \lambda R\,d\theta$`, 'Integrate each component. Use symmetry to drop or combine them.'],
        p => p.s === 'semicircle' ? T`$E = \dfrac{k\lambda}{R}\int_0^{\pi}\sin\theta\,d\theta = \dfrac{2k\lambda}{R}$`
          : T`Each component is $k\lambda/R$, so $E = \sqrt2\,k\lambda/R$.`)),
    q('rod_axis', 'Beyond the end of a rod', { m: { choices: [1, 2, 3, 4] } },
      p => T`A rod of length $L$ has charge $Q$ spread uniformly. Point $P$ is on the rod's axis, a distance $${p.m === 1 ? '' : p.m}L$ beyond one end.`,
      sym(() => 'Derive the field magnitude at $P$ in terms of $k$, $Q$ and $L$.', ['k', 'Q', 'L'], (v, p) => v.k * v.Q / (p.m * (p.m + 1) * v.L ** 2),
        p => [T`$dE = k\,dq/r^2$ with $dq = (Q/L)\,dr$`, T`Integrate from $r=${p.m}L$ to $r=${p.m + 1}L$.`],
        p => T`$E = \dfrac{kQ}{L}\left(\dfrac{1}{${p.m}L} - \dfrac{1}{${p.m + 1}L}\right) = \dfrac{kQ}{${p.m * (p.m + 1)}L^2}$`)));

  /* ---------- 8.7 Electric fields practice ---------- */
  add(7,
    q('electron_gun', 'Electron between plates', { E: { min: 2, max: 9, decimals: 1 }, d: { choices: [1, 2, 4, 5] } },
      p => T`An electron starts at rest in a uniform field of $${p.E}\times10^{3}\text{ N/C}$ and travels $${p.d}\text{ cm}$.`,
      num(() => 'Find the magnitude of its acceleration.', 'm/s²', p => E0 * p.E * 1e3 / ME,
        () => [T`$a = eE/m_e$`], p => T`$a = ${sci(E0 * p.E * 1e3 / ME)}\text{ m/s}^2$`),
      num(() => 'Find its speed after that distance.', 'm/s', p => Math.sqrt(2 * E0 * p.E * 1e3 / ME * p.d / 100),
        () => [T`$v^2 = 2ad$`, 'Convert centimeters to meters.'],
        p => T`$v = \sqrt{2ad} = ${sci(Math.sqrt(2 * E0 * p.E * 1e3 / ME * p.d / 100))}\text{ m/s}$`)),
    q('hanging_ball', 'A hanging charge', { m: { min: 2, max: 9, decimals: 1 }, th: { choices: [10, 15, 20, 30] }, E: { choices: [2, 4, 5] } },
      p => T`A $${p.m}\text{ g}$ charged ball hangs from a string at $${p.th}^\circ$ from vertical in a horizontal field of $${p.E}\times10^{4}\text{ N/C}$.`,
      num(() => 'Find the magnitude of its charge.', 'nC', p => p.m * 1e-3 * 9.8 * Math.tan(p.th * Math.PI / 180) / (p.E * 1e4) * 1e9,
        () => ['Balance tension, gravity and the electric force.', T`$qE = mg\tan\theta$`],
        p => T`$q = mg\tan\theta/E = ${sci(p.m * 1e-3 * 9.8 * Math.tan(p.th * Math.PI / 180) / (p.E * 1e4) * 1e9)}\text{ nC}$`)),
    q('falloff', 'How fields fall off', { s: { choices: ['point charge', 'very long line of charge', 'very large sheet of charge'] } },
      p => `You are near a ${p.s}, and you double your distance from it.`,
      mcq(() => 'The field is multiplied by what factor?', p => {
        const right = { 'point charge': 0, 'very long line of charge': 1, 'very large sheet of charge': 2 }[p.s];
        return [T`$\frac14$`, T`$\frac12$`, '$1$', T`$\frac18$`].map((text, i) => i === right ? { text, correct: true }
          : { text, why: 'Think about how this geometry spreads its field lines.' });
      }, () => [T`Point: $1/r^2$. Line: $1/r$. Sheet: constant.`], () => 'The more directions a source extends, the more slowly its field falls off.')),
    q('two_sheets', 'Two parallel sheets', { s: { min: 2, max: 9, decimals: 1 } },
      p => T`Two large parallel sheets have charge densities $+${p.s}\text{ nC/m}^2$ and $-${p.s}\text{ nC/m}^2$.`,
      num(() => 'Find the field magnitude between them.', 'N/C', p => p.s * 1e-9 / EPS0,
        () => [T`One sheet gives $\sigma/2\varepsilon_0$.`, 'Between the sheets the two fields point the same way.'],
        p => T`$E = \sigma/\varepsilon_0 = ${sci(p.s * 1e-9 / EPS0)}\text{ N/C}$`)));

  /* ---------- 8.8 Electric flux ---------- */
  add(8,
    q('tilted_surface', 'A tilted surface', { E: { choices: [200, 300, 500] }, A: { min: 0.2, max: 0.9, decimals: 2 }, th: { choices: [0, 30, 45, 60] } },
      p => T`A flat surface of area $${p.A}\text{ m}^2$ is in a uniform $${p.E}\text{ N/C}$ field. Its normal makes $${p.th}^\circ$ with the field.`,
      num(() => 'Find the flux through it.', 'N·m²/C', p => p.E * p.A * Math.cos(p.th * Math.PI / 180),
        () => [T`$\Phi = EA\cos\theta$`], p => T`$\Phi = ${sci(p.E * p.A * Math.cos(p.th * Math.PI / 180))}$`)),
    q('closed_uniform', 'A closed surface', { s: { choices: ['cube', 'sphere', 'cylinder', 'cone'] } },
      p => `A closed ${p.s} with no charge inside sits in a uniform electric field.`,
      mcq(() => 'What is the net flux through it?', () => [
        { text: 'Zero', correct: true },
        { text: '$EA$, where $A$ is the total surface area', why: 'Flux depends on direction. Entering flux is negative.' },
        { text: '$2EA$, where $A$ is the cross-section', why: 'Flux in and flux out have opposite signs, so they cancel.' },
        { text: 'It depends on how the surface is tilted', why: 'With no enclosed charge the net flux is zero at any tilt.' }
      ], () => ['How many field lines go in, and how many come out?'], () => T`Every line that enters also leaves, so $\Phi = 0$.`)),
    q('enclosed_charges', 'Inside and outside', { a: { choices: [5, 7, 9] }, b: { choices: [-2, -3, -4] }, c: { choices: [6, 8, 10] } },
      p => T`A closed surface contains charges of $+${p.a}\text{ nC}$ and $${p.b}\text{ nC}$. A $+${p.c}\text{ nC}$ charge is just outside.`,
      num(() => 'Find the net flux through the surface.', 'N·m²/C', p => (p.a + p.b) * 1e-9 / EPS0,
        () => [T`$\Phi = q_{enc}/\varepsilon_0$`, 'The outside charge adds no net flux.'],
        p => T`$\Phi = (${p.a + p.b}\text{ nC})/\varepsilon_0 = ${sci((p.a + p.b) * 1e-9 / EPS0)}$`)),
    q('varying_field', 'A field that varies', { n: { choices: [1, 2, 3] } },
      p => T`The field is $\vec E = bx\,\hat\imath$. A cube of side $${p.n === 1 ? '' : p.n}L$ has one face in the plane $x=0$ and lies in $x \ge 0$.`,
      sym(() => 'Derive the net flux through the cube in terms of $b$ and $L$.', ['b', 'L'], (v, p) => p.n ** 3 * v.b * v.L ** 3,
        () => ['Only the two faces perpendicular to $x$ have flux.', 'The field is zero on the face at $x=0$.'],
        p => T`$\Phi = (b\cdot ${p.n}L)(${p.n}L)^2 = ${p.n ** 3}bL^3$`)));

  /* ---------- 8.9 Gauss's law and symmetry ---------- */
  const SURFACES = {
    'very long, uniformly charged wire': 'A cylinder sharing the wire as its axis',
    'uniformly charged ball': 'A sphere with the same center',
    'very large, uniformly charged sheet': 'A short cylinder that pokes through the sheet'
  };
  add(9,
    q('pick_surface', 'Choosing a surface', { s: { choices: Object.keys(SURFACES) } },
      p => `You want the field of a ${p.s}.`,
      mcq(() => "Which Gaussian surface lets you solve for $E$ with Gauss's law?", p => [
        ...Object.entries(SURFACES).map(([source, text]) => source === p.s ? { text, correct: true }
          : { text, why: 'This surface does not match the symmetry of the source.' }),
        { text: 'A cube of any size, placed anywhere', why: "Gauss's law holds, but $E$ would not be constant on the faces." }
      ], () => ['Choose a surface where $E$ is constant on each piece, or parallel to it.'], () => 'Match the surface to the symmetry of the source.')),
    q('sheet_field', 'Field of a sheet', { n: { choices: [1, 2, 3, 4, 6] } },
      p => T`A very large insulating sheet has uniform surface charge density $${p.n === 1 ? '' : p.n}\sigma$.`,
      sym(() => T`Derive the field magnitude near it. Type <code>sigma</code> and <code>eps0</code>.`, ['sigma', 'eps0'], (v, p) => p.n * v.sigma / (2 * v.eps0),
        () => ['Use a cylinder through the sheet.', 'Flux leaves through both end caps.'],
        p => T`$2EA = ${p.n}\sigma A/\varepsilon_0 \Rightarrow E = \dfrac{${p.n}\sigma}{2\varepsilon_0}$`)),
    q('nonuniform_sphere', 'A nonuniform sphere', { n: { choices: [1, 2, 3] } },
      () => T`An insulating sphere of radius $R$ has charge density $\rho = \rho_0 r/R$.`,
      sym(p => T`Derive the field at $r = R${p.n === 1 ? '' : '/' + p.n}$. Type <code>rho0</code> and <code>eps0</code>.`, ['rho0', 'eps0', 'R'],
        (v, p) => v.rho0 * v.R / (4 * p.n ** 2 * v.eps0),
        () => [T`$Q_{enc} = \int_0^r \rho\,4\pi r'^2\,dr'$`, T`$Q_{enc} = \pi\rho_0 r^4/R$`],
        p => T`$E = \dfrac{\rho_0 r^2}{4\varepsilon_0 R} = \dfrac{\rho_0 R}{${4 * p.n ** 2}\varepsilon_0}$`)),
    q('shell', 'A charge inside a shell', { q: { choices: [2, 3, 5] }, Q: { choices: [4, 7, 8] } },
      p => T`A conducting spherical shell has net charge $+${p.Q}\text{ nC}$. A $+${p.q}\text{ nC}$ point charge is at its center.`,
      num(() => 'What is the charge on the inner surface? Include the sign.', 'nC', p => -p.q,
        () => ['The field inside the conducting material is zero.'],
        p => T`A Gaussian surface inside the metal must enclose zero charge, so the inner surface has $-${p.q}\text{ nC}$.`),
      num(() => 'What is the charge on the outer surface?', 'nC', p => p.Q + p.q,
        () => ['The two surfaces must add to the net charge of the shell.'],
        p => T`$q_{outer} = ${p.Q} - (-${p.q}) = ${p.Q + p.q}\text{ nC}$`)));

  /* ---------- lesson notes ---------- */
  const note = (idea, equations, example) => ({ idea, equations, example });
  Object.assign(NOTES, {
    unit1_lesson1: note('Charge comes in whole multiples of $e$ and is never created or destroyed. Conductors let charge move freely. In insulators it can only shift slightly, which is called polarization.',
      [T`$Q = Ne,\quad e = 1.60\times10^{-19}\text{ C}$`],
      T`Spheres with $+6\ \mu\text{C}$ and $-2\ \mu\text{C}$ touch. They share $+4\ \mu\text{C}$, so each ends with $+2\ \mu\text{C}$.`),
    unit1_lesson2: note('The force between point charges grows with each charge and falls with the square of the distance. Ratios let you skip the constants.',
      [T`$F = k\dfrac{|q_1q_2|}{r^2}$`, T`$\dfrac{F_2}{F_1} = \dfrac{q_1'q_2'}{q_1q_2}\left(\dfrac{r_1}{r_2}\right)^2$`],
      T`Double one charge and triple the distance: $F' = 2F/9$.`),
    unit1_lesson3: note('Like charges repel and opposite charges attract. With several charges, find each force separately, then add them as vectors.',
      [T`$F = k\dfrac{|q_1q_2|}{r^2},\quad k = 8.99\times10^9$`, T`$\vec F_{net} = \sum \vec F_i$`],
      T`Two $1\ \mu\text{C}$ charges $0.3\text{ m}$ apart: $F = (8.99\times10^9)(10^{-12})/0.09 = 0.10\text{ N}$.`),
    unit1_lesson4: note('The electric field is the force per unit positive charge. Field lines leave positive charge, end on negative charge, and crowd together where the field is strong.',
      [T`$\vec E = \vec F/q$`, T`$\vec F = q\vec E$`],
      T`A $2\ \mu\text{C}$ charge feels $4\text{ mN}$, so $E = 2000\text{ N/C}$.`),
    unit1_lesson5: note('A point charge makes a radial field. Fields from several charges add as vectors, so direction matters.',
      [T`$\vec E = k\dfrac{q}{r^2}\hat r$`, T`$\vec E_{net} = \sum \vec E_i$`],
      T`Midway between $+q$ and $-q$ a distance $d$ apart, both fields point the same way: $E = 2\cdot kq/(d/2)^2 = 8kq/d^2$.`),
    unit1_lesson6: note('Cut the object into point-like pieces $dq$, write the field of one piece, use symmetry to cancel components, then integrate.',
      [T`$\vec E = k\displaystyle\int\dfrac{dq}{r^2}\hat r$`, T`$dq = \lambda\,dl = \sigma\,dA = \rho\,dV$`],
      T`Ring on axis: every piece is the same distance away and only axial parts survive, so $E = kQx/(x^2+R^2)^{3/2}$.`),
    unit1_lesson7: note('Once you know the field, a charge moves like any object under a known force. Remember how each geometry falls off.',
      [T`$a = qE/m$`, T`Line: $E = \dfrac{\lambda}{2\pi\varepsilon_0 r}$`, T`Sheet: $E = \dfrac{\sigma}{2\varepsilon_0}$`],
      T`A charge in a uniform field has constant acceleration, so you can use $v^2 = v_0^2 + 2ad$.`),
    unit1_lesson8: note('Flux measures how much field passes through a surface. For a closed surface, outward is positive and inward is negative.',
      [T`$\Phi_E = \displaystyle\int \vec E\cdot d\vec A$`, T`Uniform field, flat surface: $\Phi = EA\cos\theta$`],
      T`$100\text{ N/C}$ through $0.5\text{ m}^2$ at $60^\circ$ to the normal: $\Phi = 25\text{ N}\cdot\text{m}^2/\text{C}$.`),
    unit1_lesson9: note('The net flux through any closed surface depends only on the charge inside. To solve for $E$, pick a surface that matches the symmetry.',
      [T`$\displaystyle\oint \vec E\cdot d\vec A = \dfrac{q_{enc}}{\varepsilon_0}$`],
      T`Point charge: on a sphere, $E(4\pi r^2) = q/\varepsilon_0$, so $E = q/(4\pi\varepsilon_0 r^2)$.`),
    unit1_lesson10: note('Use a sphere, cylinder or pillbox to match the source. Inside a conductor in equilibrium the field is zero.',
      [T`$\displaystyle\oint \vec E\cdot d\vec A = \dfrac{q_{enc}}{\varepsilon_0}$`, T`Inside a uniform insulating sphere: $E = \dfrac{\rho r}{3\varepsilon_0}$`],
      T`For a long line, a cylinder gives $E(2\pi rL) = \lambda L/\varepsilon_0$, so $E = \lambda/(2\pi\varepsilon_0 r)$.`)
  });
})();
