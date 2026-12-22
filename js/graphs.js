// SVG line graphs built from the same values as the question.
const Graphs = (() => {
  let ids = 0;

  function niceTicks(min, max, count) {
    const raw = (max - min) / count;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].find(m => m * mag >= raw) * mag;
    const out = [];
    for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-6; v += step) out.push(Number(v.toPrecision(12)));
    return out;
  }

  // spec: { xLabel, yLabel, xRange, yRange, fn, points?: [[x,y]] }
  function svg(spec, alt = 'Graph') {
    const W = 420, H = 280, L = 62, R = 14, T = 30, B = 44;
    const [x0, x1] = spec.xRange, [y0, y1] = spec.yRange;
    const X = x => L + (x - x0) / (x1 - x0) * (W - L - R);
    const Y = y => H - B - (y - y0) / (y1 - y0) * (H - T - B);
    const id = 'clip' + (ids++);
    let out = `<svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt}">`;
    out += `<defs><clipPath id="${id}"><rect x="${L}" y="${T - 2}" width="${W - L - R}" height="${H - T - B + 4}"/></clipPath></defs>`;

    const big = Math.max(Math.abs(y0), Math.abs(y1));
    const exp = big >= 10000 || big < 0.01 ? Math.floor(Math.log10(big) / 3) * 3 : 0;
    for (const v of niceTicks(x0, x1, 6)) {
      out += `<line class="grid-line" x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H - B}"/><text x="${X(v)}" y="${H - B + 16}" text-anchor="middle">${v}</text>`;
    }
    for (const v of niceTicks(y0, y1, 5)) {
      out += `<line class="grid-line" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 7}" y="${Y(v) + 4}" text-anchor="end">${Number((v / 10 ** exp).toPrecision(6))}</text>`;
    }
    out += `<line class="axis" x1="${L}" x2="${L}" y1="${T}" y2="${H - B}"/><line class="axis" x1="${L}" x2="${W - R}" y1="${Y(Math.max(y0, 0))}" y2="${Y(Math.max(y0, 0))}"/>`;

    // Sample the curve, breaking the path at jumps so steps aren't drawn as slopes.
    let d = '', last = null;
    const N = 600;
    for (let i = 0; i <= N; i++) {
      const x = x0 + (x1 - x0) * i / N;
      let y = spec.fn(x);
      if (Number.isNaN(y)) { last = null; continue; }
      y = Math.max(y0 - (y1 - y0), Math.min(y1 + (y1 - y0), y));
      const jump = last !== null && Math.abs(y - last) > (y1 - y0) * 0.15;
      d += `${last === null || jump ? 'M' : 'L'}${X(x).toFixed(2)} ${Y(y).toFixed(2)}`;
      last = y;
    }
    out += `<path class="curve" clip-path="url(#${id})" d="${d}"/>`;
    for (const [px, py] of spec.points || []) out += `<circle class="point" cx="${X(px)}" cy="${Y(py)}" r="4"/>`;

    out += `<text x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">${spec.xLabel}</text>`;
    out += `<text x="4" y="16">${spec.yLabel}${exp ? ` (×10^${exp})` : ''}</text></svg>`;
    return out;
  }

  // True if no two curves look nearly the same on a shared scale.
  function distinct(fns, xRange, yRange) {
    const clip = v => Math.max(yRange[0], Math.min(yRange[1], v));
    return fns.every((f, i) => fns.slice(i + 1).every(g => {
      let total = 0;
      for (let k = 1; k <= 100; k++) {
        const x = xRange[0] + (xRange[1] - xRange[0]) * k / 100;
        total += Math.abs(clip(f(x)) - clip(g(x)));
      }
      return total / 100 > 0.04 * (yRange[1] - yRange[0]);
    }));
  }

  return { svg, distinct, box: { W: 420, H: 280, L: 62, R: 14, T: 30, B: 44 } };
})();
