/* Unit 9 (Electric Potential): lesson notes and questions. T is String.raw, so TeX backslashes don't need doubling. */
(() => {
  const T = String.raw;
  const E0 = 1.602e-19, ME = 9.109e-31, MP = 1.673e-27;
  const dec = x => Number(x.toPrecision(3));

  const num = (prompt, unit, answer, hints, explain) => ({ type: 'numeric', prompt, unit, answer, hints, explain });
  const sym = (prompt, vars, answer, hints, explain) => ({ type: 'symbolic', prompt, vars, answer, hints, explain });
  const mcq = (prompt, options, hints, explain) => ({ type: 'mcq', prompt, options, hints, explain });
  const graphs = (prompt, axes, options, hints, explain) => ({ type: 'graph_mcq', prompt, axes, options, hints, explain });
  const q = (id, title, params, stem, ...parts) => ({ id, title, params, stem, parts });
  const add = (lesson, ...list) => QUESTIONS['unit2_lesson' + lesson] = list;

  /* ---------- 9.1 Potential energy and potential ---------- */
  add(1,
    q('v_from_u', 'Potential from energy', { c: { choices: [2, 4, 5, 8] }, U: { min: 2, max: 9, decimals: 1 } },
      p => T`A $+${p.c}\ \mu\text{C}$ charge at point $P$ has potential energy $${p.U}\text{ mJ}$.`,
      num(() => 'Find the electric potential at $P$.', 'V', p => p.U * 1e-3 / (p.c * 1e-6),
        () => [T`$V = U/q$`], p => T`$V = ${sci(p.U * 1e-3 / (p.c * 1e-6))}\text{ V}$`)),
    q('delta_u', 'Moving a charge', { c: { choices: [-5, -3, 2, 4] }, a: { choices: [20, 50, 80] }, b: { choices: [120, 200, 300] } },
      p => T`A $${p.c}\text{ nC}$ charge moves from a point at $${p.a}\text{ V}$ to a point at $${p.b}\text{ V}$.`,
      num(() => 'Find the change in potential energy, including the sign.', 'nJ', p => p.c * (p.b - p.a),
        () => [T`$\Delta U = q(V_f - V_i)$`], p => T`$\Delta U = (${p.c}\text{ nC})(${p.b - p.a}\text{ V}) = ${p.c * (p.b - p.a)}\text{ nJ}$`),
      num(() => 'How much work does the electric field do during the move? Include the sign.', 'nJ', p => -p.c * (p.b - p.a),
        () => [T`$W_{field} = -\Delta U$`], p => T`$W = -\Delta U = ${-p.c * (p.b - p.a)}\text{ nJ}$`)),
    q('released_charge', 'Which way does it go?', { c: { choices: ['proton', 'electron'] } },
      p => `A ${p.c} is released from rest in an electric field.`,
      mcq(() => 'What happens?', p => {
        const high = p.c === 'electron';
        return [
          { text: `It moves toward ${high ? 'higher' : 'lower'} potential and loses potential energy`, correct: true },
          { text: `It moves toward ${high ? 'lower' : 'higher'} potential and loses potential energy`, why: 'Check the sign of the charge in $\\Delta U = q\\Delta V$.' },
          { text: `It moves toward ${high ? 'higher' : 'lower'} potential and gains potential energy`, why: 'A released charge speeds up, so potential energy must decrease.' },
          { text: `It moves toward ${high ? 'lower' : 'higher'} potential and gains potential energy`, why: 'It cannot gain both kinetic and potential energy.' }
        ];
      }, () => ['A released charge always lowers its potential energy.'], () => T`It speeds up, so $\Delta U<0$. Then $\Delta U = q\Delta V$ gives the direction.`)),
    q('triangle_energy', 'Energy of three charges', { n: { choices: [2, 3, 4] } },
      p => T`Charges $+q$, $+q$ and $+${p.n}q$ are brought from far away to the corners of an equilateral triangle of side $a$.`,
      sym(() => 'Derive the total potential energy in terms of $k$, $q$ and $a$.', ['k', 'q', 'a'], (v, p) => (1 + 2 * p.n) * v.k * v.q ** 2 / v.a,
        () => ['Add one term for each pair.', 'There are three pairs.'],
        p => T`$U = \dfrac{k}{a}(q^2 + ${p.n}q^2 + ${p.n}q^2) = \dfrac{${1 + 2 * p.n}kq^2}{a}$`)));

  /* ---------- 9.2 Potential of point charges ---------- */
  add(2,
    q('point_potential', 'Potential of a point charge', { c: { choices: [-8, -5, 3, 6, 9] }, r: { min: 0.2, max: 0.9, decimals: 2 } },
      p => T`A $${p.c}\text{ nC}$ point charge is isolated. Take $V=0$ far away.`,
      num(p => T`Find $V$ at a distance of $${p.r}\text{ m}$, including the sign.`, 'V', p => K * p.c * 1e-9 / p.r,
        () => [T`$V = kq/r$. Keep the sign of $q$.`], p => T`$V = ${sci(K * p.c * 1e-9 / p.r)}\text{ V}$`)),
    q('midpoint_work', 'Between two charges', { a: { choices: [5, 7, 9] }, b: { choices: [2, 3, 4] }, d: { choices: [0.2, 0.4, 0.6] } },
      p => T`Charges $+${p.a}\text{ nC}$ and $-${p.b}\text{ nC}$ are $${p.d}\text{ m}$ apart.`,
      num(() => 'Find the potential at the midpoint.', 'V', p => K * (p.a - p.b) * 1e-9 / (p.d / 2),
        () => ['Potential is a scalar. Add the two values with their signs.'], p => T`$V = k(q_1+q_2)/(d/2) = ${sci(K * (p.a - p.b) * 1e-9 / (p.d / 2))}\text{ V}$`),
      num(() => T`How much work must you do to bring a $+2\text{ nC}$ charge from far away to the midpoint?`, 'nJ', p => 2 * K * (p.a - p.b) * 1e-9 / (p.d / 2),
        () => [T`$W = q\,\Delta V$, starting from $V=0$.`], p => T`$W = qV = ${sci(2 * K * (p.a - p.b) * 1e-9 / (p.d / 2))}\text{ nJ}$`)),
    q('ring_potential', 'On the axis of a ring', { n: { choices: [1, 2, 3] } },
      () => T`A thin ring of radius $R$ carries charge $Q$.`,
      sym(p => T`Derive the potential on the axis at $x = ${p.n === 1 ? '' : p.n}R$.`, ['k', 'Q', 'R'], (v, p) => v.k * v.Q / (v.R * Math.sqrt(p.n ** 2 + 1)),
        () => [T`Every $dq$ is the same distance from the point.`, T`That distance is $\sqrt{x^2+R^2}$.`],
        p => T`$V = \dfrac{kQ}{\sqrt{${p.n ** 2 + 1}R^2}}$`)),
    q('zero_field_v', 'Field and potential', { s: { choices: ['positive', 'negative'] } },
      p => `Two equal ${p.s} charges are a fixed distance apart. Consider the midpoint, with $V=0$ far away.`,
      mcq(() => 'Which is true there?', p => [
        { text: `The field is zero and the potential is ${p.s}`, correct: true },
        { text: 'The field and the potential are both zero', why: 'Potentials are scalars with the same sign here, so they cannot cancel.' },
        { text: `The field is nonzero and the potential is ${p.s}`, why: 'The two field vectors are equal and opposite.' },
        { text: 'The field is nonzero and the potential is zero', why: 'Check which quantity is a vector.' }
      ], () => ['Fields add as vectors. Potentials add as numbers.'], () => 'The vectors cancel, while the two potentials add.')),
    q('rod_potential', 'Beyond the end of a rod', { m: { choices: [1, 2, 3] } },
      p => T`A rod of length $L$ has charge $Q$ spread uniformly. Point $P$ is on its axis, $${p.m === 1 ? '' : p.m}L$ beyond one end.`,
      sym(() => T`Derive the potential at $P$. Use <code>ln()</code> for the natural log.`, ['k', 'Q', 'L'], (v, p) => v.k * v.Q / v.L * Math.log((p.m + 1) / p.m),
        p => [T`$V = \int k\,dq/r$ with $dq = (Q/L)\,dr$`, T`Integrate from $r=${p.m}L$ to $r=${p.m + 1}L$.`],
        p => T`$V = \dfrac{kQ}{L}\ln\dfrac{${p.m + 1}}{${p.m}}$`)));

  /* ---------- 9.3 Potential and field graphs ---------- */
  const steps = h => x => x < 1 ? h * x : x < 2 ? h : h - h / 2 * (x - 2);
  const stepGraph = p => ({ xLabel: 'x (m)', yLabel: 'V (volts)', xRange: [0, 4], yRange: [0, 1.25 * p.h], fn: steps(p.h) });
  add(3,
    q('linear_v', 'Slope of a potential graph', { s: { choices: [-40, -25, 20, 30] } },
      () => 'The graph shows potential along the $x$-axis.',
      num(() => T`Find $E_x$, including the sign.`, 'V/m', p => -p.s,
        () => [T`$E_x = -dV/dx$`], p => T`The slope is $${p.s}\text{ V/m}$, so $E_x = ${-p.s}\text{ V/m}$.`)),
    q('piecewise_v', 'Reading three regions', { h: { choices: [20, 40, 60, 80] } },
      () => 'The graph shows potential along the $x$-axis.',
      num(() => T`Find $E_x$ at $x = 0.5\text{ m}$.`, 'V/m', p => -p.h, () => [T`Take the negative of the slope.`], p => T`Slope $+${p.h}$, so $E_x=-${p.h}\text{ V/m}$.`),
      num(() => T`Find $E_x$ at $x = 1.5\text{ m}$.`, 'V/m', () => 0, () => ['What is the slope of a flat line?'], () => T`$V$ is constant, so $E_x=0$.`),
      num(() => T`Find $E_x$ at $x = 3\text{ m}$.`, 'V/m', p => p.h / 2, () => ['The line falls over two meters.'], p => T`Slope $-${p.h / 2}$, so $E_x=+${p.h / 2}\text{ V/m}$.`)),
    q('match_field', 'From potential to field', { h: { choices: [20, 40, 60, 80] } },
      () => 'The graph shows potential along the $x$-axis.',
      graphs(() => T`Which graph shows $E_x$?`,
        p => ({ xLabel: 'x (m)', yLabel: 'Ex (V/m)', xRange: [0, 4], yRange: [-1.3 * p.h, 1.3 * p.h] }),
        p => {
          const h = p.h, f = x => x < 1 ? -h : x < 2 ? 0 : h / 2;
          return [
            { fn: f, correct: true },
            { fn: x => -f(x), why: 'The field is the negative of the slope.' },
            { fn: steps(h), why: 'That is the potential itself. The field is its slope.' },
            { fn: x => Math.abs(f(x)), why: 'The component has a sign.' }
          ];
        }, () => ['Find the slope in each region, then flip its sign.'], () => T`$E_x=-dV/dx$ in each region.`)),
    q('sphere_v', 'Potential of a conducting sphere', { Q: { choices: [2, 4, 5, 8] }, R: { choices: [0.1, 0.2, 0.3] } },
      p => T`A conducting sphere of radius $R=${p.R}\text{ m}$ carries $+${p.Q}\text{ nC}$. Take $V=0$ far away.`,
      graphs(() => T`Which graph shows $V$ against distance from the center?`,
        p => ({ xLabel: 'r (m)', yLabel: 'V (volts)', xRange: [0, dec(3 * p.R)], yRange: [0, 1.7 * K * p.Q * 1e-9 / p.R] }),
        p => {
          const kq = K * p.Q * 1e-9, R = p.R;
          return [
            { fn: r => r < R ? kq / R : kq / r, correct: true },
            { fn: r => r < R ? 0 : kq / r, why: 'The field is zero inside, so $V$ is constant there, not zero.' },
            { fn: r => r < R ? kq * (3 * R * R - r * r) / (2 * R ** 3) : kq / r, why: 'That is a uniformly charged insulator.' },
            { fn: r => r < R ? kq / R : kq * R / r ** 2, why: 'Outside, potential falls as $1/r$, not $1/r^2$.' }
          ];
        }, () => ['What does zero field inside say about the change in $V$?'], () => T`$V$ is constant inside and equals $kQ/r$ outside.`)));
  QUESTIONS.unit2_lesson3[0].graph = p => {
    const v = x => 200 + p.s * x;
    return { xLabel: 'x (m)', yLabel: 'V (volts)', xRange: [0, 4], yRange: [0, 400], fn: v, points: [[0, v(0)], [4, v(4)]] };
  };
  QUESTIONS.unit2_lesson3[1].graph = stepGraph;
  QUESTIONS.unit2_lesson3[2].graph = stepGraph;

  /* ---------- 9.4 Gradients ---------- */
  add(4,
    q('power_law', 'Differentiate the potential', { n: { choices: [2, 3, 4, 5] } },
      p => T`Along the $x$-axis, $V(x) = Ax^{${p.n}}$, where $A$ is a constant.`,
      sym(() => T`Derive $E_x$ in terms of $A$ and $x$.`, ['A', 'x'], (v, p) => -p.n * v.A * v.x ** (p.n - 1),
        () => [T`$E_x = -dV/dx$`], p => T`$E_x = -${p.n}Ax^{${p.n - 1}}$`)),
    q('field_at_point', 'Field at a point', { a: { choices: [3, 4, 5] }, b: { choices: [5, 7, 9, 11] }, x: { choices: [2, 3] } },
      p => T`The potential in volts is $V = ${p.a}x^2 - ${p.b}x$, with $x$ in meters.`,
      num(p => T`Find $E_x$ at $x = ${p.x}\text{ m}$, including the sign.`, 'V/m', p => p.b - 2 * p.a * p.x,
        () => ['Differentiate, change the sign, then substitute.'], p => T`$E_x = -(${2 * p.a}x - ${p.b}) = ${p.b - 2 * p.a * p.x}\text{ V/m}$`)),
    q('integrate_field', 'Integrate the field', { n: { choices: [1, 2, 3] } },
      () => T`Along the $x$-axis, $E_x = cx^2$, where $c$ is a constant.`,
      sym(p => T`Derive $V(${p.n === 1 ? '' : p.n}L) - V(0)$ in terms of $c$ and $L$.`, ['c', 'L'], (v, p) => -v.c * (p.n * v.L) ** 3 / 3,
        () => [T`$\Delta V = -\int E_x\,dx$`], p => T`$\Delta V = -\int_0^{${p.n}L} cx^2\,dx = -\dfrac{${p.n ** 3}cL^3}{3}$`)),
    q('two_d', 'A field in two dimensions', { a: { choices: [2, 3, 5] }, x: { choices: [1, 3] }, y: { choices: [2, 4] } },
      p => T`The potential in volts is $V(x,y) = ${p.a}xy$. Consider the point $(${p.x}, ${p.y})$ in meters.`,
      num(() => T`Find $E_x$ there.`, 'V/m', p => -p.a * p.y, () => [T`$E_x = -\partial V/\partial x$`], p => T`$E_x = -${p.a}y = ${-p.a * p.y}\text{ V/m}$`),
      num(() => T`Find $E_y$ there.`, 'V/m', p => -p.a * p.x, () => [T`$E_y = -\partial V/\partial y$`], p => T`$E_y = -${p.a}x = ${-p.a * p.x}\text{ V/m}$`),
      num(() => 'Find the magnitude of the field.', 'V/m', p => p.a * Math.hypot(p.x, p.y), () => [T`$E = \sqrt{E_x^2+E_y^2}$`], p => T`$E = ${sci(p.a * Math.hypot(p.x, p.y))}\text{ V/m}$`)),
    q('equipotentials', 'Equipotential surfaces', { V: { choices: [10, 50, 100] } },
      p => T`Consider a surface on which every point is at $${p.V}\text{ V}$.`,
      mcq(() => 'How is the electric field on that surface oriented?', () => [
        { text: 'Perpendicular to the surface, toward lower potential', correct: true },
        { text: 'Perpendicular to the surface, toward higher potential', why: 'The field points down the potential.' },
        { text: 'Parallel to the surface', why: 'Then potential would change along the surface.' },
        { text: 'It must be zero', why: 'Potential can change from one surface to the next.' }
      ], () => ['Moving along the surface changes $V$ by nothing.'], () => 'No field component lies along an equipotential, and the field points toward decreasing $V$.')));

  /* ---------- 9.5 Energy conservation ---------- */
  add(5,
    q('accelerate', 'Accelerated from rest', { V: { min: 100, max: 900, decimals: 0 }, c: { choices: ['electron', 'proton'] } },
      p => T`A single ${p.c} starts from rest and accelerates through a potential difference of magnitude $${p.V}\text{ V}$.`,
      num(() => 'Find its final speed.', 'm/s', p => Math.sqrt(2 * E0 * p.V / (p.c === 'electron' ? ME : MP)),
        p => [T`$\tfrac12 mv^2 = e\,\Delta V$`, p.c === 'electron' ? T`$m_e = 9.11\times10^{-31}\text{ kg}$` : T`$m_p = 1.67\times10^{-27}\text{ kg}$`],
        p => T`$v = \sqrt{2e\Delta V/m} = ${sci(Math.sqrt(2 * E0 * p.V / (p.c === 'electron' ? ME : MP)))}\text{ m/s}$`)),
    q('closest_approach', 'Closest approach', { Z: { choices: [13, 29, 47, 79] }, E: { min: 1, max: 5, decimals: 1 } },
      p => T`A proton with $${p.E}\text{ MeV}$ of kinetic energy heads straight at a fixed nucleus of charge $+${p.Z}e$.`,
      num(() => T`Find the distance of closest approach. $1\text{ fm} = 10^{-15}\text{ m}$.`, 'fm', p => K * p.Z * E0 / (p.E * 1e6) * 1e15,
        () => ['At the closest point all kinetic energy has become potential energy.', T`$K = kZe^2/r$`],
        p => T`$r = kZe^2/K = ${sci(K * p.Z * E0 / (p.E * 1e6) * 1e15)}\text{ fm}$`)),
    q('release_speed', 'Pushed apart', { n: { choices: [2, 3, 4, 5] } },
      () => T`A particle of mass $m$ and charge $+q$ is released from rest a distance $d$ from a fixed charge $+q$.`,
      sym(p => T`Derive its speed when the separation is $${p.n}d$.`, ['k', 'q', 'm', 'd'], (v, p) => Math.sqrt(2 * v.k * v.q ** 2 / (v.m * v.d) * (1 - 1 / p.n)),
        p => [T`$U_i = U_f + \tfrac12 mv^2$`, T`$U_f = kq^2/(${p.n}d)$`],
        p => T`$v = \sqrt{\dfrac{2kq^2}{md}\left(1-\dfrac{1}{${p.n}}\right)}$`)),
    q('compare_speeds', 'Proton against alpha particle', { f: { choices: ['alpha', 'proton'] } },
      () => 'A proton and an alpha particle (charge $+2e$, about four times the proton mass) each start from rest and accelerate through the same potential difference.',
      mcq(p => p.f === 'alpha' ? 'What is $v_{alpha}/v_{proton}$?' : 'What is $v_{proton}/v_{alpha}$?', p => {
        const right = p.f === 'alpha' ? 1 : 0;
        return [T`$\sqrt2$`, T`$1/\sqrt2$`, '$2$', '$1/2$'].map((text, i) => i === right ? { text, correct: true }
          : { text, why: 'Speed depends on the square root of charge over mass.' });
      }, () => [T`$v = \sqrt{2q\Delta V/m}$`], () => T`The alpha particle has half the charge-to-mass ratio, so it is slower by $\sqrt2$.`)));

  /* ---------- 9.6 Practice ---------- */
  add(6,
    q('plates', 'Parallel plates', { V: { choices: [12, 90, 150, 600] }, d: { min: 1, max: 9, decimals: 1 } },
      p => T`Parallel plates $${p.d}\text{ mm}$ apart have a potential difference of $${p.V}\text{ V}$.`,
      num(() => 'Find the field magnitude between them.', 'V/m', p => p.V / (p.d * 1e-3),
        () => [T`For a uniform field, $E = \Delta V/d$.`], p => T`$E = ${sci(p.V / (p.d * 1e-3))}\text{ V/m}$`)),
    q('connected_spheres', 'Spheres joined by a wire', { a: { choices: [1, 2, 3] }, b: { choices: [4, 6, 9] }, Q: { choices: [30, 60, 90] } },
      p => T`Conducting spheres of radius $${p.a}\text{ cm}$ and $${p.b}\text{ cm}$ are far apart and joined by a thin wire. Together they carry $${p.Q}\text{ nC}$.`,
      num(() => 'How much charge ends up on the smaller sphere?', 'nC', p => p.Q * p.a / (p.a + p.b),
        () => ['Connected conductors reach the same potential.', T`$kq_1/R_1 = kq_2/R_2$`], p => T`$q_1 = QR_1/(R_1+R_2) = ${sci(p.Q * p.a / (p.a + p.b))}\text{ nC}$`),
      num(() => 'What is the ratio of the surface field on the small sphere to that on the large one?', '', p => p.b / p.a,
        () => [T`At a sphere's surface, $E = V/R$.`], p => T`$E_1/E_2 = R_2/R_1 = ${sci(p.b / p.a)}$`)),
    q('merging_drops', 'Merging drops', { n: { choices: [8, 27, 64, 125] }, V: { choices: [10, 20, 50] } },
      p => T`$${p.n}$ identical charged conducting drops, each at $${p.V}\text{ V}$, merge into one spherical drop.`,
      num(() => 'Find the potential of the large drop.', 'V', p => p.V * Math.round(Math.cbrt(p.n)) ** 2,
        () => ['Charge and volume are both conserved.', T`The new radius is $\sqrt[3]{N}$ times the old one.`],
        p => T`Charge grows by $${p.n}$ and radius by $${Math.round(Math.cbrt(p.n))}$, so $V' = ${p.V * Math.round(Math.cbrt(p.n)) ** 2}\text{ V}$.`)),
    q('disk', 'On the axis of a disk', { n: { choices: [0, 1, 2, 3] } },
      () => T`A thin disk of radius $R$ has uniform surface charge density $\sigma$.`,
      sym(p => T`Derive the potential ${p.n === 0 ? 'at its center' : `on the axis at $x = ${p.n === 1 ? '' : p.n}R$`}. Type <code>sigma</code> and <code>eps0</code>.`, ['sigma', 'R', 'eps0'],
        (v, p) => v.sigma * v.R / (2 * v.eps0) * (Math.sqrt(p.n ** 2 + 1) - p.n),
        () => ['Build the disk from thin rings.', T`$V = \dfrac{\sigma}{2\varepsilon_0}\left(\sqrt{x^2+R^2}-x\right)$`],
        p => p.n === 0 ? T`$V = \dfrac{\sigma R}{2\varepsilon_0}$` : T`$V = \dfrac{\sigma R}{2\varepsilon_0}\left(\sqrt{${p.n ** 2 + 1}}-${p.n}\right)$`)));

  /* ---------- lesson notes ---------- */
  const note = (idea, equations, example) => ({ idea, equations, example });
  Object.assign(NOTES, {
    unit2_lesson1: note('Potential energy belongs to a system of charges. Potential is the energy per unit charge at a point, and exists whether or not a charge is there.',
      [T`$V = U/q,\quad \Delta U = q\,\Delta V$`, T`$W_{field} = -\Delta U$`],
      T`A $2\text{ nC}$ charge moved through $+100\text{ V}$ gains $200\text{ nJ}$.`),
    unit2_lesson2: note('Potential is a scalar, so you add the contributions of each charge with their signs. No components are needed.',
      [T`$V = k\displaystyle\sum \dfrac{q_i}{r_i}$`, T`$V = k\displaystyle\int \dfrac{dq}{r}$`],
      T`At the midpoint between $+q$ and $-q$, $V=0$, although the field there is not zero.`),
    unit2_lesson3: note('The field component along an axis is the negative slope of the potential graph. A flat graph means zero field.',
      [T`$E_x = -\dfrac{dV}{dx}$`],
      T`If $V$ falls from $50\text{ V}$ to $10\text{ V}$ over $2\text{ m}$, then $E_x = +20\text{ V/m}$.`),
    unit2_lesson4: note('Differentiate the potential to get the field. Integrate the field to get a potential difference. The field points toward lower potential.',
      [T`$\vec E = -\nabla V$`, T`$\Delta V = -\displaystyle\int \vec E\cdot d\vec r$`],
      T`If $V = 3x^2$, then $E_x = -6x$.`),
    unit2_lesson5: note('The electric force is conservative, so kinetic plus potential energy stays constant.',
      [T`$K_i + U_i = K_f + U_f$`, T`$U = k\dfrac{q_1q_2}{r}$`],
      T`An electron accelerated from rest through $100\text{ V}$ gains $100\text{ eV}$, or $1.6\times10^{-17}\text{ J}$.`),
    unit2_lesson6: note('Conductors are equipotentials. Between large parallel plates the field is uniform.',
      [T`$E = \Delta V/d$`, T`Sphere surface: $V = kQ/R$`],
      T`Plates $2\text{ mm}$ apart at $10\text{ V}$ have $E = 5000\text{ V/m}$.`)
  });
})();
