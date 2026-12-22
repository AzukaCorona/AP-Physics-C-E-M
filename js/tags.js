/* Science practice for every question part. A part's skill comes from its type,
   unless OVERRIDES lists it by question id: { partIndex: skill }. */
const SKILLS = {
  '1.A': 'Create diagrams and tables',
  '1.B': 'Plot quantitative graphs',
  '1.C': 'Sketch or choose graphs',
  '2.A': 'Derive an expression',
  '2.B': 'Calculate a value',
  '2.C': 'Compare quantities',
  '2.D': 'Predict factors of change',
  '3.A': 'Design a procedure',
  '3.B': 'Make a claim',
  '3.C': 'Justify a claim'
};

(() => {
  const BY_TYPE = {
    numeric: '2.B', symbolic: '2.A', mcq: '3.B', graph_mcq: '1.C', rank: '2.C',
    order: '3.A', select: '3.A', match: '3.A', cer: '3.C', written: '3.C', plot: '1.B', linearize: '1.B', sketch: '1.C', vectors: '1.A'
  };
  const OVERRIDES = {
    coulomb_scaling: { 0: '2.D' }, scale_all: { 0: '2.D' }, new_distance: { 0: '2.D' }, geometry_scaling: { 0: '2.D' },
    falloff: { 0: '2.D' }, isolated_pull: { 0: '2.D', 1: '2.D' }, redistribute: { 1: '2.C' }, compare_speeds: { 0: '2.C' },
    line_count: { 0: '2.C' }, period_scaling: { 0: '2.D' }, turns_scaling: { 0: '2.D' }, lines_wire: { 0: '1.A' }, lines_magnet: { 0: '1.A' }, loop_solenoid: { 0: '1.A' }, loop_wire: { 0: '1.A' }, loop_toroid: { 0: '1.A' }, drift_diameter: { 0: '2.D' }, stretched_wire: { 0: '2.D' }, build_emf_circuit: { 0: '1.A' }, remove_bulb: { 0: '2.C', 1: '2.C' }, connected_spheres: { 1: '2.C' }, wired_spheres: { 2: '2.C' }, design_dielectric: { 1: '3.A' }
  };
  Object.values(QUESTIONS).flat().forEach(q => q.parts.forEach((part, i) => {
    part.skill = OVERRIDES[q.id]?.[i] || BY_TYPE[part.type];
  }));
})();
