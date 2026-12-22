/* Unit 10 (Conductors and Capacitors): lesson notes and questions. T is String.raw, so TeX backslashes don't need doubling. */
(() => {
  const T = String.raw;
  const dec = x => Number(x.toPrecision(3));

  const num = (prompt, unit, answer, hints, explain) => ({ type: 'numeric', prompt, unit, answer, hints, explain });
  const sym = (prompt, vars, answer, hints, explain) => ({ type: 'symbolic', prompt, vars, answer, hints, explain });
  const mcq = (prompt, options, hints, explain) => ({ type: 'mcq', prompt, options, hints, explain });
  const graphs = (prompt, axes, options, hints, explain) => ({ type: 'graph_mcq', prompt, axes, options, hints, explain });
  const q = (id, title, params, stem, ...parts) => ({ id, title, params, stem, parts });
  const withGraph = (graph, question) => ({ ...question, graph });
  const add = (lesson, ...list) => QUESTIONS['unit3_lesson' + lesson] = (QUESTIONS['unit3_lesson' + lesson] || []).concat(list);
  // Multiple choice where the first option listed is the right one.
  const pick = (...list) => list.map(([text, why], i) => i === 0 ? { text, correct: true } : { text, why });

  /* ---------- 10.1 Electrostatic equilibrium ---------- */
  add(1,
    q('excess_charge', 'Where the charge goes', { s: { choices: ['positive', 'negative'] } },
      p => `A solid, irregularly shaped conductor is given a ${p.s} excess charge and reaches equilibrium.`,
      mcq(() => 'Which statement is true?', () => pick(
        ['The charge is on the surface and the field inside is zero'],
        ['The charge is spread evenly through the volume', 'Like charges push each other to the surface.'],
        ['The charge is on the surface, spread evenly regardless of shape', 'It crowds where the surface is sharply curved.'],
        ['The field is zero just outside the surface', 'Surface charge makes a field just outside.']
      ), () => ['If there were a field inside, what would free electrons do?'], () => 'Charges move until the internal field vanishes, leaving excess charge on the surface.')),
    q('surface_field', 'Just outside a conductor', { s: { min: 2, max: 9, decimals: 1 } },
      p => T`The local surface charge density on a conductor is $${p.s}\ \mu\text{C/m}^2$.`,
      num(() => 'Find the field magnitude just outside that spot.', 'N/C', p => p.s * 1e-6 / EPS0,
        () => [T`For a conductor, $E = \sigma/\varepsilon_0$.`], p => T`$E = ${sci(p.s * 1e-6 / EPS0)}\text{ N/C}$`)),
    q('shell_graph', 'A thick neutral shell', { q: { choices: [2, 4, 6] }, a: { choices: [0.1, 0.2, 0.3] } },
      p => T`A $+${p.q}\text{ nC}$ point charge is at the center of a neutral conducting shell with inner radius $${p.a}\text{ m}$ and outer radius $${dec(2 * p.a)}\text{ m}$.`,
      graphs(() => T`Which graph shows $E$ against $r$?`,
        p => ({ xLabel: 'r (m)', yLabel: 'E (N/C)', xRange: [0, dec(4 * p.a)], yRange: [0, 1.3 * K * p.q * 1e-9 / p.a ** 2] }),
        p => {
          const f = r => K * p.q * 1e-9 / r ** 2, a = p.a, b = 2 * p.a;
          return [
            { fn: r => r > a && r < b ? 0 : f(r), correct: true },
            { fn: f, why: 'The field must vanish inside the conducting material.' },
            { fn: r => r < b ? 0 : f(r), why: 'The cavity contains a charge, so it has a field.' },
            { fn: r => r < a ? f(r) : 0, why: 'A neutral shell does not screen the outside world from the charge inside.' }
          ];
        }, () => ['Treat the three regions separately.'], () => T`$E=kq/r^2$ in the cavity and outside, and zero in the metal.`)),
    q('shell_density', 'Induced charge density', { n: { choices: [1, 2, 3, 4] } },
      p => T`A point charge $+q$ is at the center of a conducting shell with inner radius $a$ and outer radius $b$. The shell's net charge is $+${p.n === 1 ? '' : p.n}q$.`,
      mcq(() => 'What is the total charge on the inner surface?', () => pick(
        ['$-q$'], ['$+q$', 'It must cancel the central charge.'], ['Zero', 'Then there would be a field in the metal.'], ['It depends on the net charge of the shell', 'Only the central charge sets it.']
      ), () => ['Enclose the inner surface with a Gaussian surface in the metal.'], () => T`Enclosed charge must be zero, so the inner surface holds $-q$.`),
      sym(() => T`Derive the surface charge density on the <b>outer</b> surface.`, ['q', 'b'], (v, p) => (p.n + 1) * v.q / (4 * Math.PI * v.b ** 2),
        () => ['Charge on the two surfaces adds to the net charge.', T`Divide by $4\pi b^2$.`],
        p => T`$\sigma = \dfrac{${p.n + 1}q}{4\pi b^2}$`)));

  /* ---------- 10.2 Boundaries and shielding ---------- */
  add(2,
    q('faraday_cage', 'Inside a metal box', { s: { choices: ['A charged rod is brought near it', 'It is placed in a strong uniform field', 'It is given a large net charge'] } },
      p => `A closed, hollow metal box has nothing inside. ${p.s}.`,
      mcq(() => 'What is the field inside the box in equilibrium?', () => pick(
        ['Zero'], ['The same as if the box were absent', 'Surface charges rearrange and cancel it inside.'],
        ['Weaker but not zero', 'The cancellation in a conductor is complete.'], ['Pointing toward the nearest wall', 'There is no field in an empty cavity.']
      ), () => ['The whole conductor is at one potential.'], () => 'Surface charge arranges itself so the field in an empty cavity is zero.')),
    q('wired_spheres', 'Sharing through a wire', { a: { choices: [1, 2, 3] }, b: { choices: [4, 6, 9] }, Q: { choices: [20, 40, 60] } },
      p => T`A sphere of radius $${p.a}\text{ cm}$ carries $${p.Q}\text{ nC}$. It is wired to a distant neutral sphere of radius $${p.b}\text{ cm}$.`,
      num(() => 'Find the common final potential.', 'V', p => K * p.Q * 1e-9 / ((p.a + p.b) / 100),
        () => [T`$q_1+q_2=Q$ and $kq_1/R_1 = kq_2/R_2$.`], p => T`$V = kQ/(R_1+R_2) = ${sci(K * p.Q * 1e-9 / ((p.a + p.b) / 100))}\text{ V}$`),
      num(() => 'How much charge moves to the larger sphere?', 'nC', p => p.Q * p.b / (p.a + p.b),
        () => ['Charge divides in proportion to radius.'], p => T`$q_2 = QR_2/(R_1+R_2) = ${sci(p.Q * p.b / (p.a + p.b))}\text{ nC}$`),
      mcq(() => 'Which sphere has the larger surface charge density?', () => pick(
        ['The smaller sphere'], ['The larger sphere', 'It has more charge, but its area grows even faster.'], ['They are equal', 'Equal potential does not mean equal density.']
      ), () => [T`$\sigma = \varepsilon_0 V/R$`], () => T`At equal potential, $\sigma \propto 1/R$.`)),
    q('induced_density', 'A slab in a field', { E: { min: 2, max: 9, decimals: 1 } },
      p => T`A large neutral metal slab is placed perpendicular to a uniform field of $${p.E}\times10^{4}\text{ N/C}$.`,
      num(() => 'Find the magnitude of the induced surface charge density on each face.', 'nC/m²', p => EPS0 * p.E * 1e4 * 1e9,
        () => ['The induced charges must cancel the field inside.', T`$\sigma = \varepsilon_0 E$`], p => T`$\sigma = ${sci(EPS0 * p.E * 1e4 * 1e9)}\text{ nC/m}^2$`)),
    q('density_from_v', 'Density on a charged sphere', { n: { choices: [1, 2, 3] } },
      p => T`A conducting sphere of radius $${p.n === 1 ? '' : p.n}R$ is held at potential $V$.`,
      sym(() => T`Derive its surface charge density. Type <code>eps0</code>.`, ['V', 'R', 'eps0'], (v, p) => v.eps0 * v.V / (p.n * v.R),
        () => [T`Find $Q$ from $V=kQ/r$, then divide by the area.`], p => T`$\sigma = \dfrac{\varepsilon_0 V}{${p.n === 1 ? '' : p.n}R}$`)));

  /* ---------- 10.3 Capacitance and geometry ---------- */
  add(3,
    q('plate_c', 'Parallel plate capacitance', { A: { choices: [50, 100, 200, 400] }, d: { min: 0.5, max: 3, decimals: 1 } },
      p => T`Parallel plates of area $${p.A}\text{ cm}^2$ are $${p.d}\text{ mm}$ apart in air.`,
      num(() => 'Find the capacitance.', 'pF', p => EPS0 * p.A * 1e-4 / (p.d * 1e-3) * 1e12,
        () => [T`$C = \varepsilon_0 A/d$`, T`$1\text{ cm}^2 = 10^{-4}\text{ m}^2$`], p => T`$C = ${sci(EPS0 * p.A * 1e-4 / (p.d * 1e-3) * 1e12)}\text{ pF}$`),
      num(() => T`How much charge is stored at $12\text{ V}$?`, 'pC', p => EPS0 * p.A * 1e-4 / (p.d * 1e-3) * 1e12 * 12,
        () => [T`$Q=CV$`], p => T`$Q = ${sci(EPS0 * p.A * 1e-4 / (p.d * 1e-3) * 1e12 * 12)}\text{ pC}$`)),
    q('geometry_scaling', 'Changing the geometry', { a: { choices: [2, 3, 5] }, b: { choices: [4, 7] } },
      p => T`A parallel plate capacitor has its area multiplied by $${p.a}$ and its separation multiplied by $${p.b}$.`,
      mcq(() => 'What is the new capacitance?', p => pick(
        [T`$\frac{${p.a}}{${p.b}}C$`], [T`$\frac{${p.b}}{${p.a}}C$`, 'Area is in the numerator.'], [`$${p.a * p.b}C$`, 'A larger gap lowers capacitance.'], [T`$\frac{${p.a}}{${p.b * p.b}}C$`, 'Capacitance goes as $1/d$, not $1/d^2$.']
      ), () => [T`$C \propto A/d$`], p => T`$C' = \dfrac{${p.a}}{${p.b}}C$`)),
    q('c_vs_d', 'Capacitance against separation', { C: { choices: [20, 40, 60] }, d: { choices: [1, 2] } },
      p => T`A parallel plate capacitor has $C=${p.C}\text{ pF}$ when the separation is $${p.d}\text{ mm}$.`,
      graphs(() => 'Which graph shows capacitance against separation?',
        p => ({ xLabel: 'd (mm)', yLabel: 'C (pF)', xRange: [0, 4 * p.d], yRange: [0, 2 * p.C] }),
        p => [
          { fn: d => p.C * p.d / d, correct: true },
          { fn: d => p.C * d / p.d, why: 'Capacitance falls as the plates separate.' },
          { fn: d => p.C * (1.25 - 0.25 * d / p.d), why: 'The relationship is not linear.' },
          { fn: d => p.C * (p.d / d) ** 2, why: 'It goes as $1/d$.' }
        ], () => [T`What is $C$ at twice the separation?`], () => T`$C \propto 1/d$.`)),
    q('isolated_pull', 'Pulling the plates apart', { n: { choices: [2, 3, 4] } },
      p => T`A capacitor is charged, <b>disconnected</b> from the battery, and then its separation is multiplied by $${p.n}$.`,
      mcq(() => 'What happens to the voltage?', p => pick(
        [T`It is multiplied by $${p.n}$`], [T`It is divided by $${p.n}$`, 'Charge is fixed while capacitance falls.'], ['It stays the same', 'That would need a connected battery.'], [T`It is multiplied by $${p.n * p.n}$`, 'The dependence is linear.']
      ), () => [T`$V=Q/C$ with $Q$ fixed.`], p => T`$C$ is divided by $${p.n}$, so $V$ is multiplied by $${p.n}$.`),
      mcq(() => 'What happens to the stored energy?', p => pick(
        [T`It is multiplied by $${p.n}$`], [T`It is divided by $${p.n}$`, 'You did work pulling the plates, so energy rises.'], ['It stays the same', 'You must do work against the attraction.'], [T`It is multiplied by $${p.n * p.n}$`, 'Use $U=Q^2/2C$.']
      ), () => [T`$U = Q^2/2C$`], p => T`$U$ is multiplied by $${p.n}$. The extra energy is the work you did.`)));

  /* ---------- 10.4 Deriving configurations ---------- */
  add(4,
    q('derive_plates', 'Derive: parallel plates', { n: { choices: [1, 2, 3] } },
      p => T`Two plates of area $A$ carry $\pm Q$ and are separated by $${p.n === 1 ? '' : p.n}d$.`,
      sym(() => T`Derive the field between them. Type <code>eps0</code>.`, ['Q', 'A', 'eps0'], v => v.Q / (v.eps0 * v.A),
        () => [T`$E = \sigma/\varepsilon_0$`], () => T`$E = Q/(\varepsilon_0 A)$`),
      sym(() => 'Now derive the capacitance.', ['A', 'd', 'eps0'], (v, p) => v.eps0 * v.A / (p.n * v.d),
        () => [T`$\Delta V = E \times \text{gap}$, then $C=Q/\Delta V$.`], p => T`$C = \dfrac{\varepsilon_0 A}{${p.n === 1 ? '' : p.n}d}$`)),
    q('derive_spheres', 'Derive: spherical capacitor', { n: { choices: [2, 3, 4] } },
      p => T`Concentric conducting spheres of radii $a$ and $${p.n}a$ carry $+Q$ (inner) and $-Q$ (outer).`,
      mcq(() => 'What is the field between them?', () => pick(
        [T`$\dfrac{Q}{4\pi\varepsilon_0 r^2}$`], [T`$\dfrac{Q}{2\pi\varepsilon_0 r}$`, 'That has cylindrical symmetry.'], [T`$\dfrac{Q}{\varepsilon_0 4\pi a^2}$`, 'The field is not uniform between spheres.'], ['Zero', 'The inner charge is enclosed.']
      ), () => ["Use Gauss's law with a sphere of radius $r$."], () => 'Only the inner charge is enclosed.'),
      sym(() => T`Derive the capacitance. Type <code>eps0</code>.`, ['a', 'eps0'], (v, p) => 4 * Math.PI * v.eps0 * p.n * v.a / (p.n - 1),
        p => [T`$\Delta V = \int_a^{${p.n}a} E\,dr$`, T`$C = Q/\Delta V$`], p => T`$C = \dfrac{4\pi\varepsilon_0 (a)(${p.n}a)}{${p.n}a - a} = 4\pi\varepsilon_0 a\dfrac{${p.n}}{${p.n - 1}}$`)),
    q('derive_cylinder', 'Derive: coaxial cable', { n: { choices: [2, 3, 5, 10] } },
      p => T`A long coaxial cable has length $L$, inner radius $a$ and outer radius $${p.n}a$.`,
      sym(() => T`Derive its capacitance. Type <code>eps0</code> and <code>ln()</code>.`, ['L', 'eps0'], (v, p) => 2 * Math.PI * v.eps0 * v.L / Math.log(p.n),
        () => [T`$E = \lambda/(2\pi\varepsilon_0 r)$`, T`$\Delta V = \int E\,dr$ gives a logarithm.`], p => T`$C = \dfrac{2\pi\varepsilon_0 L}{\ln ${p.n}}$`)),
    q('derive_self', 'Derive: isolated sphere', { n: { choices: [1, 2, 3, 4] } },
      p => T`An isolated conducting sphere has radius $${p.n === 1 ? '' : p.n}R$. The other "plate" is at infinity.`,
      sym(() => T`Derive its capacitance. Type <code>eps0</code>.`, ['R', 'eps0'], (v, p) => 4 * Math.PI * v.eps0 * p.n * v.R,
        () => [T`$V = kQ/r$ at the surface.`], p => T`$C = Q/V = 4\pi\varepsilon_0 (${p.n}R)$`)));

  /* ---------- 10.5 Q against V (adds to the sample question) ---------- */
  const line = (slope, x, xLabel, yLabel) => ({ xLabel, yLabel, xRange: [0, x], yRange: [0, slope * x], fn: v => slope * v, points: [[x, slope * x]] });
  add(5,
    withGraph(p => line(p.C, p.V, 'V (volts)', 'Q (µC)'),
      q('energy_area', 'Energy from the area', { C: { choices: [2, 3, 4, 5] }, V: { choices: [10, 20, 30] } },
        () => 'The graph shows charge against voltage for a capacitor.',
        num(() => 'Find the energy stored at the marked point.', 'µJ', p => p.C * p.V ** 2 / 2,
          () => ['Find the area of the triangle.'], p => T`$U = \tfrac12 QV = \tfrac12(${p.C * p.V})(${p.V}) = ${p.C * p.V ** 2 / 2}\ \mu\text{J}$`))),
    withGraph(p => line(1 / p.C, 12 * p.C, 'Q (µC)', 'V (volts)'),
      q('v_against_q', 'Axes swapped', { C: { choices: [2, 4, 5, 8] } },
        () => 'Read the axes carefully. This graph shows voltage against charge.',
        num(() => 'Find the capacitance.', 'µF', p => p.C, () => ['What does the slope equal here?'], p => T`The slope is $1/C$, so $C = ${p.C}\ \mu\text{F}$.`))),
    withGraph(p => ({ xLabel: 'V (volts)', yLabel: 'Q (µC)', xRange: [0, 10], yRange: [0, 25 * p.C], fn: v => p.C * v }),
      q('new_line', 'A second capacitor', { C: { choices: [2, 3, 4] }, f: { choices: ['twice', 'half'] } },
        p => T`The graph is for capacitor $X$. Capacitor $Y$ has the same plate area and ${p.f} the plate separation.`,
        graphs(() => T`Which graph is correct for $Y$?`,
          p => ({ xLabel: 'V (volts)', yLabel: 'Q (µC)', xRange: [0, 10], yRange: [0, 25 * p.C] }),
          p => {
            const right = p.f === 'twice' ? p.C / 2 : 2 * p.C, wrong = p.f === 'twice' ? 2 * p.C : p.C / 2;
            return [
              { fn: v => right * v, correct: true },
              { fn: v => wrong * v, why: 'Capacitance is inversely proportional to separation.' },
              { fn: v => p.C * v, why: 'Changing the separation changes the capacitance.' },
              { fn: v => right * v * v / 4, why: 'Charge stays proportional to voltage.' }
            ];
          }, () => ['First find how $C$ changes.'], () => T`The slope is $C \propto 1/d$.`))));

  /* ---------- 10.6 Networks and energy ---------- */
  add(6,
    q('series_pair', 'Two in series', { a: { choices: [3, 4, 6] }, b: { choices: [8, 12] } },
      p => T`Capacitors of $${p.a}\ \mu\text{F}$ and $${p.b}\ \mu\text{F}$ are connected in series.`,
      num(() => 'Find the equivalent capacitance.', 'µF', p => p.a * p.b / (p.a + p.b),
        () => [T`$1/C = 1/C_1 + 1/C_2$`], p => T`$C = ${sci(p.a * p.b / (p.a + p.b))}\ \mu\text{F}$`),
      mcq(() => 'Which quantity is the same for both capacitors?', () => pick(
        ['Charge'], ['Voltage', 'That is true in parallel.'], ['Stored energy', 'Energy is $Q^2/2C$, and the capacitances differ.'], ['None of them', 'The isolated middle section forces one of these to match.']
      ), () => ['The wire between them starts neutral and is isolated.'], () => 'Series capacitors carry equal charge.')),
    q('mixed_network', 'A mixed network', { a: { choices: [2, 4, 5] }, b: { choices: [3, 6] }, V: { choices: [12, 18, 24] } },
      p => T`A $${p.V}\text{ V}$ battery connects to $C_1=${p.a}\ \mu\text{F}$ in series with a parallel pair, $C_2=C_3=${p.b}\ \mu\text{F}$.`,
      num(() => 'Find the equivalent capacitance.', 'µF', p => 2 * p.a * p.b / (p.a + 2 * p.b),
        () => ['Combine the parallel pair first.'], p => T`$C = \dfrac{(${p.a})(${2 * p.b})}{${p.a + 2 * p.b}} = ${sci(2 * p.a * p.b / (p.a + 2 * p.b))}\ \mu\text{F}$`),
      num(() => T`Find the charge on $C_1$.`, 'µC', p => 2 * p.a * p.b / (p.a + 2 * p.b) * p.V,
        () => ['It equals the total charge from the battery.'], p => T`$Q = CV = ${sci(2 * p.a * p.b / (p.a + 2 * p.b) * p.V)}\ \mu\text{C}$`),
      num(() => T`Find the voltage across $C_2$.`, 'V', p => p.V * p.a / (p.a + 2 * p.b),
        () => [T`Subtract the voltage across $C_1$ from the battery voltage.`], p => T`$V_2 = V - Q/C_1 = ${sci(p.V * p.a / (p.a + 2 * p.b))}\text{ V}$`)),
    q('redistribute', 'Connecting a second capacitor', { n: { choices: [2, 3, 4] } },
      p => T`A capacitor $C$ charged to voltage $V$ is disconnected, then joined to an uncharged capacitor $${p.n}C$.`,
      sym(() => 'Derive the final voltage.', ['V'], (v, p) => v.V / (1 + p.n), () => ['Charge is conserved and both end at one voltage.'], p => T`$CV = (C+${p.n}C)V_f \Rightarrow V_f = V/${p.n + 1}$`),
      mcq(() => 'What fraction of the original energy remains?', p => pick(
        [T`$\frac{1}{${p.n + 1}}$`], ['All of it', 'Energy is lost as charge flows.'], [T`$\frac{1}{${(p.n + 1) ** 2}}$`, 'Include both capacitors.'], [T`$\frac{${p.n}}{${p.n + 1}}$`, 'That is the fraction lost.']
      ), () => [T`$U=\tfrac12 C_{total}V_f^2$`], p => T`$U_f/U_i = 1/${p.n + 1}$`)),
    q('energy_v', 'Energy at a voltage', { C: { min: 2, max: 9, decimals: 1 }, V: { choices: [6, 12, 50] } },
      p => T`A $${p.C}\ \mu\text{F}$ capacitor is charged to $${p.V}\text{ V}$.`,
      num(() => 'Find the stored energy.', 'µJ', p => p.C * p.V ** 2 / 2, () => [T`$U = \tfrac12 CV^2$`], p => T`$U = ${sci(p.C * p.V ** 2 / 2)}\ \mu\text{J}$`)));

  /* ---------- 10.7 Dielectric polarization ---------- */
  add(7,
    q('why_field_drops', 'Why the field drops', { m: { choices: ['glass', 'paper', 'plastic', 'mica'] } },
      p => `A slab of ${p.m} is placed between the plates of an isolated charged capacitor.`,
      mcq(() => 'Why does the field inside the slab weaken?', () => pick(
        ['Polarization creates bound surface charge whose field opposes the original'], ['Free electrons move to the faces and cancel the field', 'An insulator has no free electrons to move across it.'],
        ['The slab absorbs charge from the plates', 'The plate charge does not change.'], ['The slab increases the plate separation', 'The geometry of the plates is unchanged.']
      ), () => ['Think of each molecule stretching or turning.'], () => 'Aligned dipoles leave bound charge on the faces, opposing the applied field.')),
    q('reduced_field', 'Field in a dielectric', { E: { min: 2, max: 9, decimals: 1 }, k: { choices: [2, 2.5, 4, 5] } },
      p => T`An isolated capacitor has field $${p.E}\times10^{5}\text{ V/m}$. A dielectric with $\kappa=${p.k}$ fills it.`,
      num(() => 'Find the new field.', 'V/m', p => p.E * 1e5 / p.k, () => [T`$E = E_0/\kappa$`], p => T`$E = ${sci(p.E * 1e5 / p.k)}\text{ V/m}$`)),
    q('bound_charge', 'Bound charge', { k: { choices: [2, 3, 4, 5] } },
      p => T`An isolated capacitor has plate charge density $\sigma$. A dielectric with $\kappa = ${p.k}$ fills it.`,
      sym(() => 'Derive the magnitude of the bound charge density on a face of the dielectric.', ['sigma'], (v, p) => v.sigma * (1 - 1 / p.k),
        p => [T`The net field is $E_0/${p.k}$.`, T`$(\sigma - \sigma_b)/\varepsilon_0 = E$`], p => T`$\sigma_b = \sigma\left(1-\tfrac{1}{${p.k}}\right)$`)),
    q('half_filled_field', 'A half-filled gap', { k: { choices: [2, 3, 4] }, E: { choices: [200, 400, 600] } },
      p => T`An isolated capacitor with a $4\text{ mm}$ gap has field $${p.E}\text{ V/m}$. A slab with $\kappa=${p.k}$ fills from $x=2\text{ mm}$ to $x=4\text{ mm}$.`,
      graphs(() => 'Which graph shows the field across the gap?',
        p => ({ xLabel: 'x (mm)', yLabel: 'E (V/m)', xRange: [0, 4], yRange: [0, 1.3 * p.E * 2] }),
        p => [
          { fn: x => x < 2 ? p.E : p.E / p.k, correct: true },
          { fn: x => x < 2 ? p.E : 2 * p.E, why: 'A dielectric reduces the field inside it.' },
          { fn: x => x < 2 ? p.E : 0, why: 'Only a conductor removes the field entirely.' },
          { fn: () => p.E, why: 'Bound charge changes the field inside the slab.' }
        ], () => ['The plate charge is unchanged, so what happens in the empty half?'], () => T`The field is unchanged in air and divided by $\kappa$ in the slab.`)));

  /* ---------- 10.8 Dielectrics practice ---------- */
  add(8,
    q('isolated_insert', 'Inserted while disconnected', { C: { choices: [2, 4, 6] }, V: { choices: [30, 60, 120] }, k: { choices: [2, 3, 5] } },
      p => T`A $${p.C}\ \mu\text{F}$ capacitor is charged to $${p.V}\text{ V}$ and disconnected. A dielectric with $\kappa=${p.k}$ is inserted.`,
      num(() => 'Find the new capacitance.', 'µF', p => p.k * p.C, () => [T`$C=\kappa C_0$`], p => T`$C = ${p.k * p.C}\ \mu\text{F}$`),
      num(() => 'Find the new voltage.', 'V', p => p.V / p.k, () => ['The charge cannot change.'], p => T`$V = V_0/\kappa = ${p.V / p.k}\text{ V}$`),
      num(() => 'Find the new stored energy.', 'µJ', p => p.C * p.V ** 2 / 2 / p.k, () => [T`$U = \tfrac12 CV^2$`], p => T`$U = ${sci(p.C * p.V ** 2 / 2 / p.k)}\ \mu\text{J}$`)),
    q('connected_insert', 'Inserted while connected', { C: { choices: [2, 4, 6] }, V: { choices: [9, 12, 24] }, k: { choices: [2, 3, 5] } },
      p => T`A $${p.C}\ \mu\text{F}$ capacitor stays connected to a $${p.V}\text{ V}$ battery while a dielectric with $\kappa=${p.k}$ is inserted.`,
      num(() => 'How much additional charge flows from the battery?', 'µC', p => (p.k - 1) * p.C * p.V, () => [T`Compare $Q=CV$ before and after.`], p => T`$\Delta Q = (\kappa-1)C_0V = ${(p.k - 1) * p.C * p.V}\ \mu\text{C}$`),
      mcq(() => 'What happens to the field between the plates?', () => pick(
        ['It stays the same'], ['It decreases', 'The battery holds the voltage fixed.'], ['It increases', 'Voltage and separation are both unchanged.']
      ), () => [T`$E=V/d$`], () => 'Voltage and gap are fixed, so the field is too.')),
    q('layered', 'A slab half as thick as the gap', { k: { choices: [2, 3, 4, 5] } },
      p => T`A slab with $\kappa = ${p.k}$, half as thick as the gap $d$, is placed in a parallel plate capacitor of area $A$.`,
      sym(() => T`Derive the capacitance. Type <code>eps0</code>.`, ['A', 'd', 'eps0'], (v, p) => 2 * p.k / (p.k + 1) * v.eps0 * v.A / v.d,
        () => ['Treat it as two capacitors in series.', T`Each has thickness $d/2$.`], p => T`$C = \dfrac{${2 * p.k}}{${p.k + 1}}\dfrac{\varepsilon_0 A}{d}$`)),
    q('energy_kappa', 'Energy against dielectric constant', { U: { choices: [40, 60, 80, 120] } },
      p => T`An isolated charged capacitor stores $${p.U}\ \mu\text{J}$ with no dielectric. Materials with different $\kappa$ are inserted in turn.`,
      graphs(() => T`Which graph shows stored energy against $\kappa$?`,
        p => ({ xLabel: 'κ', yLabel: 'U (µJ)', xRange: [1, 5], yRange: [0, 2 * p.U] }),
        p => [
          { fn: k => p.U / k, correct: true },
          { fn: k => p.U * k, why: 'That is the case with a battery connected, where voltage is fixed.' },
          { fn: k => p.U / k ** 2, why: 'With fixed charge, $U=Q^2/2C$.' },
          { fn: () => p.U, why: 'The capacitance changes, so the energy does too.' }
        ], () => ['What stays fixed when isolated?'], () => T`$U = Q^2/(2\kappa C_0)$.`)));

  /* ---------- lesson notes ---------- */
  const note = (idea, equations, example) => ({ idea, equations, example });
  Object.assign(NOTES, {
    unit3_lesson1: note('In equilibrium a conductor has no field inside its material, carries excess charge on its surfaces, and is an equipotential.',
      [T`Just outside: $E = \sigma/\varepsilon_0$, perpendicular to the surface`], T`A charge $+q$ in a cavity pulls $-q$ onto the cavity wall.`),
    unit3_lesson2: note('Conductors shield their empty cavities from outside fields. Connected conductors exchange charge until their potentials match.',
      [T`Connected spheres: $\dfrac{q_1}{R_1} = \dfrac{q_2}{R_2}$`], T`Radii $1$ and $3$ sharing $8\text{ nC}$ end with $2\text{ nC}$ and $6\text{ nC}$.`),
    unit3_lesson3: note('Capacitance is charge stored per volt. It depends on geometry and material, not on the charge or voltage.',
      [T`$C = Q/V$`, T`$C = \dfrac{\varepsilon_0 A}{d}$`], T`Doubling the area and halving the gap makes $C$ four times as large.`),
    unit3_lesson4: note('To derive a capacitance: put charge on the conductors, find the field, integrate it for the voltage, then divide.',
      [T`$E$ from Gauss's law`, T`$\Delta V = \displaystyle\int E\,dr$`, T`$C = Q/\Delta V$`], T`Isolated sphere: $V = Q/(4\pi\varepsilon_0 R)$, so $C = 4\pi\varepsilon_0 R$.`),
    unit3_lesson5: note('On a graph of charge against voltage, the slope is capacitance and the area is stored energy. Check which quantity is on which axis.',
      [T`$C = \Delta Q/\Delta V$`, T`$U = \tfrac12 QV$`], T`$12\ \mu\text{C}$ at $6\text{ V}$ means $2\ \mu\text{F}$ and $36\ \mu\text{J}$.`),
    unit3_lesson6: note('Parallel capacitors share voltage and add. Series capacitors share charge and add as reciprocals.',
      [T`$C_p = \sum C_i$`, T`$\dfrac{1}{C_s} = \sum \dfrac{1}{C_i}$`, T`$U = \tfrac12 CV^2 = \dfrac{Q^2}{2C}$`], T`$3\ \mu\text{F}$ and $6\ \mu\text{F}$ give $9\ \mu\text{F}$ in parallel and $2\ \mu\text{F}$ in series.`),
    unit3_lesson7: note('A dielectric polarizes. Its bound surface charge partly cancels the applied field.',
      [T`$E = E_0/\kappa$ (fixed plate charge)`, T`$C = \kappa C_0$`], T`With $\kappa = 4$, an isolated capacitor's field drops to a quarter.`),
    unit3_lesson8: note('First decide what is held fixed. Disconnected means fixed charge. Connected to a battery means fixed voltage.',
      [T`Fixed $Q$: $V = V_0/\kappa,\ U = U_0/\kappa$`, T`Fixed $V$: $Q = \kappa Q_0,\ U = \kappa U_0$`], T`Inserting $\kappa=2$ with the battery connected doubles charge and energy.`)
  });
})();
