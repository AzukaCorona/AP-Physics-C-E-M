/* Sample questions. To add one, append it to a lesson's list.

   { id, title,
     params: { name: {min, max, decimals} | {choices: [...]} },
     stem:  p => "text, with math between $ signs",
     graph: p => ({ xLabel, yLabel, xRange, yRange, fn, points }),     // optional
     parts: [ { type, prompt: p => "...", hints: p => [...], explain: p => "...", ... } ] }

   Part types:
     numeric    answer(p), unit
     symbolic   vars: [...], answer(v, p)
     mcq        options(p): [{ text, correct } | { text, why }]
     graph_mcq  axes(p): {xLabel, yLabel, xRange, yRange}, options(p): [{ fn, correct } | { fn, why }]
*/
const K = 8.99e9, EPS0 = 8.854e-12;
const sci = x => {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e > -3 && e < 4) return String(Number(x.toPrecision(3)));
  return `${(x / 10 ** e).toFixed(2)}\\times 10^{${e}}`;
};

const NOTES = {}; // lesson id -> { idea, equations, example }
const QUESTIONS = {
  // 8.3 Coulomb's Law Practice
  unit1_lesson3: [
    {
      id: 'coulomb_force', title: 'Force between two charges',
      params: { q1: { min: 2, max: 9, decimals: 1 }, q2: { min: 2, max: 9, decimals: 1 }, r: { min: 0.2, max: 0.9, decimals: 2 } },
      stem: p => `Point charges of $${p.q1}\\ \\mu\\text{C}$ and $${p.q2}\\ \\mu\\text{C}$ are $${p.r}\\text{ m}$ apart.`,
      parts: [{
        type: 'numeric', unit: 'N',
        prompt: () => 'Find the magnitude of the force on either charge.',
        answer: p => K * p.q1 * p.q2 * 1e-12 / p.r ** 2,
        hints: p => ['Use $F = k\\dfrac{|q_1 q_2|}{r^2}$.', 'Convert microcoulombs to coulombs: $1\\ \\mu\\text{C} = 10^{-6}\\text{ C}$.'],
        explain: p => `$F = \\dfrac{(8.99\\times10^9)(${p.q1}\\times10^{-6})(${p.q2}\\times10^{-6})}{(${p.r})^2} = ${sci(K * p.q1 * p.q2 * 1e-12 / p.r ** 2)}\\text{ N}$`
      }]
    },
    {
      id: 'coulomb_scaling', title: 'Scaling the force',
      params: { n: { choices: [2, 3, 4, 5] }, m: { choices: [2, 3] } },
      stem: p => `Two point charges exert a force $F$ on each other. One charge is multiplied by $${p.m}$ and the separation is multiplied by $${p.n}$.`,
      parts: [{
        type: 'mcq', prompt: () => 'What is the new force?',
        options: p => [
          { text: `$\\frac{${p.m}}{${p.n * p.n}}F$`, correct: true },
          { text: `$\\frac{${p.m}}{${p.n}}F$`, why: 'The force depends on $1/r^2$, not $1/r$.' },
          { text: `$${p.m * p.n * p.n}F$`, why: 'Increasing the separation weakens the force.' },
          { text: `$\\frac{${p.m * p.m}}{${p.n * p.n}}F$`, why: 'Only one of the two charges was multiplied.' }
        ],
        hints: () => ['Write $F \\propto q_1 q_2 / r^2$ and replace each changed quantity.'],
        explain: p => `$F' = k\\dfrac{(${p.m}q_1)q_2}{(${p.n}r)^2} = \\dfrac{${p.m}}{${p.n * p.n}}F$`
      }]
    },
    {
      id: 'coulomb_midpoint', title: 'A charge at the midpoint',
      params: { a: { choices: [3, 4, 5, 6] } },
      stem: p => `Charges $+q$ and $+${p.a}q$ are fixed a distance $d$ apart. A charge $+Q$ is placed at the midpoint.`,
      parts: [{
        type: 'symbolic', vars: ['k', 'q', 'Q', 'd'],
        prompt: () => 'Derive the magnitude of the net force on $Q$ in terms of $k$, $q$, $Q$ and $d$.',
        answer: (v, p) => 4 * (p.a - 1) * v.k * v.q * v.Q / v.d ** 2,
        hints: () => ['Each charge is $d/2$ from $Q$.', 'The two forces on $Q$ point in opposite directions, so subtract them.'],
        explain: p => `$F = \\dfrac{kQ(${p.a}q - q)}{(d/2)^2} = \\dfrac{${4 * (p.a - 1)}kqQ}{d^2}$`
      }]
    },
    {
      id: 'coulomb_line', title: 'Three charges on a line',
      params: { q1: { choices: [2, 3, 4] }, q2: { choices: [2, 3, 5] }, q3: { choices: [1, 2, 3] }, a: { choices: [0.2, 0.3, 0.5] } },
      stem: p => `Three charges lie on the $x$-axis: $+${p.q1}\\ \\mu\\text{C}$ at $x=0$, $-${p.q2}\\ \\mu\\text{C}$ at $x=${p.a}\\text{ m}$, and $+${p.q3}\\ \\mu\\text{C}$ at $x=${Number((2 * p.a).toFixed(1))}\\text{ m}$.`,
      parts: [
        {
          type: 'numeric', unit: 'N', prompt: () => 'Find the magnitude of the force on the third charge from the <b>first</b> charge.',
          answer: p => K * p.q1 * p.q3 * 1e-12 / (2 * p.a) ** 2,
          hints: () => ['The distance between these two charges is $2a$.'],
          explain: p => `$F_{13} = ${sci(K * p.q1 * p.q3 * 1e-12 / (2 * p.a) ** 2)}\\text{ N}$, pointing in $+x$ (repulsion).`
        },
        {
          type: 'numeric', unit: 'N', prompt: () => 'Find the magnitude of the force on the third charge from the <b>second</b> charge.',
          answer: p => K * p.q2 * p.q3 * 1e-12 / p.a ** 2,
          hints: () => ['The distance between these two charges is $a$.'],
          explain: p => `$F_{23} = ${sci(K * p.q2 * p.q3 * 1e-12 / p.a ** 2)}\\text{ N}$, pointing in $-x$ (attraction).`
        },
        {
          type: 'mcq', prompt: () => 'Which way does the net force on the third charge point?',
          options: () => [
            { text: 'Toward $-x$', correct: true },
            { text: 'Toward $+x$', why: 'Compare the sizes of your two answers. The attraction is larger.' },
            { text: 'The net force is zero', why: 'Your two forces have different magnitudes.' }
          ],
          hints: () => ['Like charges repel and opposite charges attract.'],
          explain: () => 'The attraction toward the second charge is larger than the repulsion from the first.'
        }
      ]
    }
  ],

  // 8.10 Gauss's Law Practice
  unit1_lesson10: [
    {
      id: 'conducting_sphere', title: 'Charged conducting sphere',
      params: { Q: { choices: [2, 4, 5, 8] }, R: { choices: [0.1, 0.2, 0.3] } },
      stem: p => `A solid conducting sphere of radius $R=${p.R}\\text{ m}$ carries charge $+${p.Q}\\text{ nC}$.`,
      parts: [
        {
          type: 'numeric', unit: 'N/C', prompt: p => `Find the electric field magnitude at $r = ${Number((2 * p.R).toFixed(1))}\\text{ m}$.`,
          answer: p => K * p.Q * 1e-9 / (2 * p.R) ** 2,
          hints: () => ['Outside a charged sphere, the field matches that of a point charge.'],
          explain: p => `$E = kQ/r^2 = ${sci(K * p.Q * 1e-9 / (2 * p.R) ** 2)}\\text{ N/C}$`
        },
        {
          type: 'graph_mcq', prompt: () => 'Which graph shows $E$ as a function of distance $r$ from the center?',
          axes: p => ({ xLabel: 'r (m)', yLabel: 'E (N/C)', xRange: [0, 3 * p.R], yRange: [0, 1.3 * K * p.Q * 1e-9 / p.R ** 2] }),
          options: p => {
            const kq = K * p.Q * 1e-9, R = p.R;
            return [
              { fn: r => r < R ? 0 : kq / r ** 2, correct: true },
              { fn: r => r < R ? kq * r / R ** 3 : kq / r ** 2, why: 'That is a uniformly charged insulator.' },
              { fn: r => kq / r ** 2, why: 'The field inside a conductor in equilibrium is zero.' },
              { fn: r => r < R ? kq / R ** 2 : kq / r ** 2, why: 'That treats the field like the potential, which is constant inside.' }
            ];
          },
          hints: () => ['Where does the excess charge sit on a conductor?'],
          explain: () => 'All the charge is on the surface, so $E=0$ inside and falls as $1/r^2$ outside.'
        }
      ]
    },
    {
      id: 'insulating_sphere', title: 'Uniformly charged insulating sphere',
      params: { n: { choices: [2, 3, 4, 5] } },
      stem: () => 'An insulating sphere of radius $R$ has uniform volume charge density $\\rho$.',
      parts: [{
        type: 'symbolic', vars: ['rho', 'eps0', 'R'],
        prompt: p => `Derive the field magnitude at a distance $r = R/${p.n}$ from the center. Type <code>rho</code> for $\\rho$ and <code>eps0</code> for $\\varepsilon_0$.`,
        answer: (v, p) => v.rho * v.R / (3 * p.n * v.eps0),
        hints: () => ['Choose a spherical Gaussian surface of radius $r$.', '$Q_\\text{enc} = \\rho\\,\\tfrac43\\pi r^3$'],
        explain: p => `$E(4\\pi r^2) = \\dfrac{\\rho \\frac43 \\pi r^3}{\\varepsilon_0} \\Rightarrow E = \\dfrac{\\rho r}{3\\varepsilon_0} = \\dfrac{\\rho R}{${3 * p.n}\\varepsilon_0}$`
      }]
    },
    {
      id: 'cube_flux', title: 'Flux through a cube',
      params: { q: { min: 2, max: 9, decimals: 1 } },
      stem: p => `A $+${p.q}\\text{ nC}$ point charge sits at the center of a cube.`,
      parts: [{
        type: 'numeric', unit: 'N·m²/C', prompt: () => 'Find the electric flux through <b>one face</b> of the cube.',
        answer: p => p.q * 1e-9 / EPS0 / 6,
        hints: () => ["Gauss's law gives the total flux, $q/\\varepsilon_0$.", 'By symmetry, all six faces get the same share.'],
        explain: p => `$\\Phi = q/(6\\varepsilon_0) = ${sci(p.q * 1e-9 / EPS0 / 6)}\\text{ N}\\cdot\\text{m}^2/\\text{C}$`
      }]
    },
    {
      id: 'line_charge_graph', title: 'Reading a field graph',
      params: { lam: { choices: [2, 3, 4, 6] }, r0: { choices: [0.2, 0.4, 0.5] } },
      stem: p => `The graph shows the field near a very long line of charge. At the marked point, $r=${p.r0}\\text{ m}$ and $E=${Math.round(2 * K * p.lam * 1e-9 / p.r0)}\\text{ N/C}$.`,
      graph: p => {
        const f = r => 2 * K * p.lam * 1e-9 / r;
        return { xLabel: 'r (m)', yLabel: 'E (N/C)', xRange: [0, 1], yRange: [0, 2 * f(p.r0)], fn: r => r > 0 ? f(r) : NaN, points: [[p.r0, f(p.r0)]] };
      },
      parts: [{
        type: 'numeric', unit: 'nC/m', prompt: () => 'Find the linear charge density $\\lambda$.',
        answer: p => p.lam,
        hints: () => ["Gauss's law for a long line gives $E = \\dfrac{\\lambda}{2\\pi\\varepsilon_0 r}$."],
        explain: p => `$\\lambda = 2\\pi\\varepsilon_0 rE = ${p.lam}\\text{ nC/m}$`
      }]
    }
  ],

  // 10.5 Q vs V Graph Analysis
  unit3_lesson5: [
    {
      id: 'capacitor_graph', title: 'A capacitor from its graph',
      params: { C: { min: 2, max: 8, decimals: 0 }, V: { choices: [6, 9, 12] } },
      stem: () => 'The graph shows the charge stored on a capacitor as the voltage across it increases.',
      graph: p => ({ xLabel: 'V (volts)', yLabel: 'Q (µC)', xRange: [0, p.V], yRange: [0, p.C * p.V], fn: v => p.C * v, points: [[p.V, p.C * p.V]] }),
      parts: [
        {
          type: 'numeric', unit: 'µF', prompt: () => 'Find the capacitance.',
          answer: p => p.C, hints: () => ['$C = Q/V$ is the slope of this graph.'],
          explain: p => `$C = ${p.C * p.V}\\ \\mu\\text{C} / ${p.V}\\text{ V} = ${p.C}\\ \\mu\\text{F}$`
        },
        {
          type: 'mcq', prompt: () => 'What does the area under the line represent?',
          options: () => [
            { text: 'Energy stored in the capacitor', correct: true },
            { text: 'Capacitance', why: 'Capacitance is the slope.' },
            { text: 'Current', why: 'Current is the rate of change of charge with time.' },
            { text: 'Electric field', why: 'Field is related to voltage and plate separation.' }
          ],
          hints: () => ['Check the units of volts times coulombs.'],
          explain: () => '$U = \\int V\\,dQ$. For a straight line through the origin, the areas on either side are both $\\tfrac12 QV$.'
        },
        {
          type: 'graph_mcq', prompt: () => 'Which graph shows the stored energy $U$ as a function of $V$?',
          axes: p => ({ xLabel: 'V (volts)', yLabel: 'U (µJ)', xRange: [0, p.V], yRange: [0, 0.6 * p.C * p.V ** 2] }),
          options: p => {
            const top = 0.5 * p.C * p.V ** 2;
            return [
              { fn: v => 0.5 * p.C * v * v, correct: true },
              { fn: v => top * v / p.V, why: 'Energy is not linear in voltage, because the charge grows with voltage too.' },
              { fn: v => top * Math.sqrt(v / p.V), why: 'That is $U \\propto \\sqrt{V}$. The dependence is $V^2$.' },
              { fn: () => top, why: 'Stored energy changes as the voltage changes.' }
            ];
          },
          hints: () => ['$U = \\tfrac12 CV^2$'],
          explain: () => '$U = \\tfrac12 CV^2$ is a parabola starting at the origin.'
        }
      ]
    }
  ]
};
