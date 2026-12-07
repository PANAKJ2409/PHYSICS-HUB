import type { CategoryId } from '../types';

export interface FormulaVariable {
  key: string;
  symbol: string; // KaTeX
  name: string;
  unit: string;
  defaultValue: number;
  min?: number;
  hint?: string;
}

export interface Formula {
  id: string;
  name: string;
  category: CategoryId;
  equation: string; // KaTeX
  description: string;
  tags: string[];
  defaultTarget: string;
  variables: FormulaVariable[];
  constantsNote?: { tex: string; text: string }[];
  solve: (target: string, v: Record<string, number>) => number;
}

const G = 6.6743e-11;
const K_E = 8.9875517923e9;
const C_LIGHT = 299792458;
const H_PLANCK = 6.62607015e-34;
const R_GAS = 8.314462618;

export const FORMULAS: Formula[] = [
  {
    id: 'newton-second-law',
    name: "Newton's Second Law",
    category: 'mechanics',
    equation: 'F = m a',
    description: 'The net force on an object equals its mass times its acceleration.',
    tags: ['force', 'mass', 'acceleration', 'newton', 'dynamics'],
    defaultTarget: 'F',
    variables: [
      { key: 'F', symbol: 'F', name: 'Net force', unit: 'N', defaultValue: 20 },
      { key: 'm', symbol: 'm', name: 'Mass', unit: 'kg', defaultValue: 4, min: 0 },
      { key: 'a', symbol: 'a', name: 'Acceleration', unit: 'm/s²', defaultValue: 5 },
    ],
    solve: (t, v) => {
      if (t === 'F') return v.m * v.a;
      if (t === 'm') return v.F / v.a;
      return v.F / v.m;
    },
  },
  {
    id: 'kinematics-velocity',
    name: 'Kinematic Velocity Equation',
    category: 'mechanics',
    equation: 'v^2 = u^2 + 2 a s',
    description: 'Relates final and initial velocities under constant acceleration without needing time.',
    tags: ['kinematics', 'velocity', 'acceleration', 'displacement', 'motion'],
    defaultTarget: 'v',
    variables: [
      { key: 'v', symbol: 'v', name: 'Final speed', unit: 'm/s', defaultValue: 20, min: 0 },
      { key: 'u', symbol: 'u', name: 'Initial velocity', unit: 'm/s', defaultValue: 5 },
      { key: 'a', symbol: 'a', name: 'Acceleration', unit: 'm/s²', defaultValue: 3 },
      { key: 's', symbol: 's', name: 'Displacement', unit: 'm', defaultValue: 62.5 },
    ],
    solve: (t, v) => {
      if (t === 'v') return Math.sqrt(v.u * v.u + 2 * v.a * v.s);
      if (t === 'u') return Math.sqrt(v.v * v.v - 2 * v.a * v.s);
      if (t === 'a') return (v.v * v.v - v.u * v.u) / (2 * v.s);
      return (v.v * v.v - v.u * v.u) / (2 * v.a);
    },
  },
  {
    id: 'kinetic-energy',
    name: 'Kinetic Energy',
    category: 'mechanics',
    equation: 'K = \\tfrac{1}{2} m v^2',
    description: 'Energy possessed by an object due to its motion.',
    tags: ['energy', 'kinetic', 'mass', 'speed', 'work'],
    defaultTarget: 'K',
    variables: [
      { key: 'K', symbol: 'K', name: 'Kinetic energy', unit: 'J', defaultValue: 1000, min: 0 },
      { key: 'm', symbol: 'm', name: 'Mass', unit: 'kg', defaultValue: 2, min: 0 },
      { key: 'v', symbol: 'v', name: 'Speed', unit: 'm/s', defaultValue: 31.6227766, min: 0 },
    ],
    solve: (t, v) => {
      if (t === 'K') return 0.5 * v.m * v.v * v.v;
      if (t === 'm') return (2 * v.K) / (v.v * v.v);
      return Math.sqrt((2 * v.K) / v.m);
    },
  },
  {
    id: 'momentum',
    name: 'Linear Momentum',
    category: 'mechanics',
    equation: 'p = m v',
    description: 'Momentum is conserved in any isolated system during collisions.',
    tags: ['momentum', 'collision', 'impulse', 'mass', 'velocity'],
    defaultTarget: 'p',
    variables: [
      { key: 'p', symbol: 'p', name: 'Momentum', unit: 'kg·m/s', defaultValue: 60 },
      { key: 'm', symbol: 'm', name: 'Mass', unit: 'kg', defaultValue: 3, min: 0 },
      { key: 'v', symbol: 'v', name: 'Velocity', unit: 'm/s', defaultValue: 20 },
    ],
    solve: (t, v) => {
      if (t === 'p') return v.m * v.v;
      if (t === 'm') return v.p / v.v;
      return v.p / v.m;
    },
  },
  {
    id: 'gravitational-pe',
    name: 'Gravitational Potential Energy',
    category: 'mechanics',
    equation: 'U = m g h',
    description: 'Stored energy of a mass raised to a height near a planetary surface.',
    tags: ['potential', 'energy', 'gravity', 'height'],
    defaultTarget: 'U',
    variables: [
      { key: 'U', symbol: 'U', name: 'Potential energy', unit: 'J', defaultValue: 490.5 },
      { key: 'm', symbol: 'm', name: 'Mass', unit: 'kg', defaultValue: 5, min: 0 },
      { key: 'g', symbol: 'g', name: 'Gravity', unit: 'm/s²', defaultValue: 9.81, min: 0 },
      { key: 'h', symbol: 'h', name: 'Height', unit: 'm', defaultValue: 10, min: 0 },
    ],
    solve: (t, v) => {
      if (t === 'U') return v.m * v.g * v.h;
      if (t === 'm') return v.U / (v.g * v.h);
      if (t === 'g') return v.U / (v.m * v.h);
      return v.U / (v.m * v.g);
    },
  },
  {
    id: 'universal-gravitation',
    name: 'Universal Gravitation',
    category: 'mechanics',
    equation: 'F = G \\frac{m_1 m_2}{r^2}',
    description: 'Attractive force between any two point masses separated by distance r.',
    tags: ['newton', 'gravity', 'orbit', 'force', 'inverse square'],
    defaultTarget: 'F',
    constantsNote: [{ tex: 'G = 6.6743 \\times 10^{-11}\\ \\mathrm{N\\,m^2/kg^2}', text: 'Gravitational constant' }],
    variables: [
      { key: 'F', symbol: 'F', name: 'Gravitational force', unit: 'N', defaultValue: 3.52e22, min: 0 },
      { key: 'm1', symbol: 'm_1', name: 'Mass 1 (Earth)', unit: 'kg', defaultValue: 5.972e24, min: 0 },
      { key: 'm2', symbol: 'm_2', name: 'Mass 2 (Moon)', unit: 'kg', defaultValue: 7.348e22, min: 0 },
      { key: 'r', symbol: 'r', name: 'Separation', unit: 'm', defaultValue: 3.844e8, min: 0 },
    ],
    solve: (t, v) => {
      if (t === 'F') return (G * v.m1 * v.m2) / (v.r * v.r);
      if (t === 'm1') return (v.F * v.r * v.r) / (G * v.m2);
      if (t === 'm2') return (v.F * v.r * v.r) / (G * v.m1);
      return Math.sqrt((G * v.m1 * v.m2) / v.F);
    },
  },
  {
    id: 'centripetal',
    name: 'Centripetal Acceleration',
    category: 'mechanics',
    equation: 'a_c = \\frac{v^2}{r}',
    description: 'Inward acceleration required to keep an object moving in a circle.',
    tags: ['circular', 'orbit', 'centripetal', 'radius', 'speed'],
    defaultTarget: 'ac',
    variables: [
      { key: 'ac', symbol: 'a_c', name: 'Centripetal acceleration', unit: 'm/s²', defaultValue: 8, min: 0 },
      { key: 'v', symbol: 'v', name: 'Tangential speed', unit: 'm/s', defaultValue: 20, min: 0 },
      { key: 'r', symbol: 'r', name: 'Radius', unit: 'm', defaultValue: 50, min: 0 },
    ],
    solve: (t, v) => {
      if (t === 'ac') return (v.v * v.v) / v.r;
      if (t === 'v') return Math.sqrt(Math.max(0, v.ac * v.r));
      return (v.v * v.v) / v.ac;
    },
  },
  {
    id: 'pendulum',
    name: 'Simple Pendulum Period',
    category: 'mechanics',
    equation: 'T = 2\\pi \\sqrt{\\frac{L}{g}}',
    description: 'Period of small-angle oscillations of a simple pendulum.',
    tags: ['pendulum', 'oscillation', 'period', 'shm', 'gravity'],
    defaultTarget: 'T',
    variables: [
      { key: 'T', symbol: 'T', name: 'Period', unit: 's', defaultValue: 2.006, min: 0 },
      { key: 'L', symbol: 'L', name: 'Length', unit: 'm', defaultValue: 1, min: 0 },
      { key: 'g', symbol: 'g', name: 'Gravity', unit: 'm/s²', defaultValue: 9.81, min: 0 },
    ],
    solve: (t, v) => {
      if (t === 'T') return 2 * Math.PI * Math.sqrt(v.L / v.g);
      if (t === 'L') return v.g * Math.pow(v.T / (2 * Math.PI), 2);
      return v.L / Math.pow(v.T / (2 * Math.PI), 2);
    },
  },
  {
    id: 'work',
    name: 'Mechanical Work',
    category: 'mechanics',
    equation: 'W = F d \\cos\\theta',
    description: 'Energy transferred by a force acting through a displacement.',
    tags: ['work', 'energy', 'force', 'angle', 'dot product'],
    defaultTarget: 'W',
    variables: [
      { key: 'W', symbol: 'W', name: 'Work done', unit: 'J', defaultValue: 500 },
      { key: 'F', symbol: 'F', name: 'Force', unit: 'N', defaultValue: 50, min: 0 },
      { key: 'd', symbol: 'd', name: 'Displacement', unit: 'm', defaultValue: 10, min: 0 },
      { key: 'theta', symbol: '\\theta', name: 'Angle', unit: '°', defaultValue: 0, hint: '0°–180°' },
    ],
    solve: (t, v) => {
      const c = Math.cos((v.theta * Math.PI) / 180);
      if (t === 'W') return v.F * v.d * c;
      if (t === 'F') return v.W / (v.d * c);
      if (t === 'd') return v.W / (v.F * c);
      const ratio = v.W / (v.F * v.d);
      if (Math.abs(ratio) > 1) return NaN; // |W| cannot exceed F·d
      return (Math.acos(ratio) * 180) / Math.PI;
    },
  },
  {
    id: 'power',
    name: 'Mechanical Power',
    category: 'mechanics',
    equation: 'P = \\frac{W}{t}',
    description: 'Rate at which work is done or energy is transferred.',
    tags: ['power', 'work', 'watts', 'time'],
    defaultTarget: 'P',
    variables: [
      { key: 'P', symbol: 'P', name: 'Power', unit: 'W', defaultValue: 250, min: 0 },
      { key: 'W', symbol: 'W', name: 'Work / energy', unit: 'J', defaultValue: 1500 },
      { key: 't', symbol: 't', name: 'Time', unit: 's', defaultValue: 6, min: 0 },
    ],
    solve: (t, v) => {
      if (t === 'P') return v.W / v.t;
      if (t === 'W') return v.P * v.t;
      return v.W / v.P;
    },
  },
  {
    id: 'ohms-law',
    name: "Ohm's Law",
    category: 'electromagnetism',
    equation: 'V = I R',
    description: 'Voltage across a conductor is proportional to the current through it.',
    tags: ['voltage', 'current', 'resistance', 'circuit', 'ohm'],
    defaultTarget: 'V',
    variables: [
      { key: 'V', symbol: 'V', name: 'Voltage', unit: 'V', defaultValue: 12 },
      { key: 'I', symbol: 'I', name: 'Current', unit: 'A', defaultValue: 2 },
      { key: 'R', symbol: 'R', name: 'Resistance', unit: 'Ω', defaultValue: 6, min: 0 },
    ],
    solve: (t, v) => {
      if (t === 'V') return v.I * v.R;
      if (t === 'I') return v.V / v.R;
      return v.V / v.I;
    },
  },
  {
    id: 'electric-power',
    name: 'Electrical Power',
    category: 'electromagnetism',
    equation: 'P = V I',
    description: 'Rate of electrical energy consumption or delivery in a circuit.',
    tags: ['power', 'circuit', 'watts', 'voltage', 'current'],
    defaultTarget: 'P',
    variables: [
      { key: 'P', symbol: 'P', name: 'Power', unit: 'W', defaultValue: 60, min: 0 },
      { key: 'V', symbol: 'V', name: 'Voltage', unit: 'V', defaultValue: 120 },
      { key: 'I', symbol: 'I', name: 'Current', unit: 'A', defaultValue: 0.5 },
    ],
    solve: (t, v) => {
      if (t === 'P') return v.V * v.I;
      if (t === 'V') return v.P / v.I;
      return v.P / v.V;
    },
  },
  {
    id: 'coulombs-law',
    name: "Coulomb's Law",
    category: 'electromagnetism',
    equation: 'F = k_e \\frac{|q_1 q_2|}{r^2}',
    description: 'Electrostatic force magnitude between two stationary point charges.',
    tags: ['charge', 'electric', 'coulomb', 'force', 'field'],
    defaultTarget: 'F',
    constantsNote: [{ tex: 'k_e = 8.988 \\times 10^{9}\\ \\mathrm{N\\,m^2/C^2}', text: 'Coulomb constant' }],
    variables: [
      { key: 'F', symbol: 'F', name: 'Force magnitude', unit: 'N', defaultValue: 0.008988, min: 0 },
      { key: 'q1', symbol: 'q_1', name: 'Charge 1', unit: 'C', defaultValue: 1e-6 },
      { key: 'q2', symbol: 'q_2', name: 'Charge 2', unit: 'C', defaultValue: -1e-6 },
      { key: 'r', symbol: 'r', name: 'Separation', unit: 'm', defaultValue: 1, min: 0 },
    ],
    solve: (t, v) => {
      const q1 = Math.abs(v.q1);
      const q2 = Math.abs(v.q2);
      if (t === 'F') return (K_E * q1 * q2) / (v.r * v.r);
      if (t === 'q1') return (v.F * v.r * v.r) / (K_E * q2);
      if (t === 'q2') return (v.F * v.r * v.r) / (K_E * q1);
      return Math.sqrt((K_E * q1 * q2) / v.F);
    },
  },
  {
    id: 'capacitance',
    name: 'Capacitor Charge',
    category: 'electromagnetism',
    equation: 'Q = C V',
    description: 'Charge stored on a capacitor at a given potential difference.',
    tags: ['capacitor', 'charge', 'capacitance', 'farad', 'voltage'],
    defaultTarget: 'Q',
    variables: [
      { key: 'Q', symbol: 'Q', name: 'Stored charge', unit: 'C', defaultValue: 4.7e-5 },
      { key: 'C', symbol: 'C', name: 'Capacitance', unit: 'F', defaultValue: 1e-5, min: 0 },
      { key: 'V', symbol: 'V', name: 'Voltage', unit: 'V', defaultValue: 4.7 },
    ],
    solve: (t, v) => {
      if (t === 'Q') return v.C * v.V;
      if (t === 'C') return v.Q / v.V;
      return v.Q / v.C;
    },
  },
  {
    id: 'wave-speed',
    name: 'Wave Speed Relation',
    category: 'waves',
    equation: 'v = f \\lambda',
    description: 'Wave speed equals frequency multiplied by wavelength.',
    tags: ['wave', 'frequency', 'wavelength', 'sound', 'light'],
    defaultTarget: 'v',
    variables: [
      { key: 'v', symbol: 'v', name: 'Wave speed', unit: 'm/s', defaultValue: 343, min: 0 },
      { key: 'f', symbol: 'f', name: 'Frequency', unit: 'Hz', defaultValue: 490, min: 0 },
      { key: 'lambda', symbol: '\\lambda', name: 'Wavelength', unit: 'm', defaultValue: 0.7, min: 0 },
    ],
    solve: (t, v) => {
      if (t === 'v') return v.f * v.lambda;
      if (t === 'f') return v.v / v.lambda;
      return v.v / v.f;
    },
  },
  {
    id: 'snells-law',
    name: "Snell's Law of Refraction",
    category: 'waves',
    equation: 'n_1 \\sin\\theta_1 = n_2 \\sin\\theta_2',
    description: 'Describes how light bends when crossing between two transparent media.',
    tags: ['optics', 'refraction', 'lens', 'light', 'snell', 'prism'],
    defaultTarget: 'theta2',
    variables: [
      { key: 'n1', symbol: 'n_1', name: 'Refractive index 1', unit: '', defaultValue: 1, min: 0 },
      { key: 'theta1', symbol: '\\theta_1', name: 'Incident angle', unit: '°', defaultValue: 30 },
      { key: 'n2', symbol: 'n_2', name: 'Refractive index 2', unit: '', defaultValue: 1.5, min: 0 },
      { key: 'theta2', symbol: '\\theta_2', name: 'Refracted angle', unit: '°', defaultValue: 19.47 },
    ],
    solve: (t, v) => {
      const s1 = Math.sin((v.theta1 * Math.PI) / 180);
      const s2 = Math.sin((v.theta2 * Math.PI) / 180);
      if (t === 'theta2') {
        const ratio = (v.n1 * s1) / v.n2;
        if (Math.abs(ratio) > 1) return NaN; // total internal reflection
        return (Math.asin(ratio) * 180) / Math.PI;
      }
      if (t === 'theta1') {
        const ratio = (v.n2 * s2) / v.n1;
        if (Math.abs(ratio) > 1) return NaN;
        return (Math.asin(ratio) * 180) / Math.PI;
      }
      if (t === 'n2') return (v.n1 * s1) / s2;
      return (v.n2 * s2) / s1;
    },
  },
  {
    id: 'ideal-gas',
    name: 'Ideal Gas Law',
    category: 'thermodynamics',
    equation: 'P V = n R T',
    description: 'Equation of state relating pressure, volume, moles, and absolute temperature.',
    tags: ['gas', 'pressure', 'volume', 'temperature', 'moles', 'kelvin'],
    defaultTarget: 'P',
    constantsNote: [{ tex: 'R = 8.3145\\ \\mathrm{J/(mol\\cdot K)}', text: 'Universal gas constant (T in kelvin)' }],
    variables: [
      { key: 'P', symbol: 'P', name: 'Pressure', unit: 'Pa', defaultValue: 124725, min: 0 },
      { key: 'V', symbol: 'V', name: 'Volume', unit: 'm³', defaultValue: 0.02495, min: 0 },
      { key: 'n', symbol: 'n', name: 'Amount of gas', unit: 'mol', defaultValue: 1, min: 0 },
      { key: 'T', symbol: 'T', name: 'Temperature', unit: 'K', defaultValue: 300, min: 0 },
    ],
    solve: (t, v) => {
      if (t === 'P') return (v.n * R_GAS * v.T) / v.V;
      if (t === 'V') return (v.n * R_GAS * v.T) / v.P;
      if (t === 'n') return (v.P * v.V) / (R_GAS * v.T);
      return (v.P * v.V) / (v.n * R_GAS);
    },
  },
  {
    id: 'specific-heat',
    name: 'Specific Heat Capacity',
    category: 'thermodynamics',
    equation: 'Q = m c \\Delta T',
    description: 'Heat energy required to change a substance’s temperature without a phase change.',
    tags: ['heat', 'calorimetry', 'temperature', 'thermal', 'water'],
    defaultTarget: 'Q',
    variables: [
      { key: 'Q', symbol: 'Q', name: 'Heat energy', unit: 'J', defaultValue: 20900 },
      { key: 'm', symbol: 'm', name: 'Mass', unit: 'kg', defaultValue: 0.5, min: 0 },
      { key: 'c', symbol: 'c', name: 'Specific heat', unit: 'J/(kg·K)', defaultValue: 4180, min: 0 },
      { key: 'dT', symbol: '\\Delta T', name: 'Temperature change', unit: 'K', defaultValue: 10 },
    ],
    solve: (t, v) => {
      if (t === 'Q') return v.m * v.c * v.dT;
      if (t === 'm') return v.Q / (v.c * v.dT);
      if (t === 'c') return v.Q / (v.m * v.dT);
      return v.Q / (v.m * v.c);
    },
  },
  {
    id: 'photon-energy',
    name: 'Photon Energy',
    category: 'modern',
    equation: 'E = h f',
    description: 'Energy of a single quantum of electromagnetic radiation.',
    tags: ['quantum', 'photon', 'planck', 'photoelectric', 'light', 'frequency'],
    defaultTarget: 'E',
    constantsNote: [{ tex: 'h = 6.626 \\times 10^{-34}\\ \\mathrm{J\\cdot s}', text: 'Planck constant (1 eV = 1.602×10⁻¹⁹ J)' }],
    variables: [
      { key: 'E', symbol: 'E', name: 'Photon energy', unit: 'J', defaultValue: 3.03e-19 },
      { key: 'f', symbol: 'f', name: 'Frequency', unit: 'Hz', defaultValue: 4.57e14, min: 0 },
    ],
    solve: (t, v) => {
      if (t === 'E') return H_PLANCK * v.f;
      return v.E / H_PLANCK;
    },
  },
  {
    id: 'mass-energy',
    name: 'Mass–Energy Equivalence',
    category: 'modern',
    equation: 'E = m c^2',
    description: 'Rest energy contained in a mass m according to special relativity.',
    tags: ['einstein', 'relativity', 'energy', 'nuclear', 'mass'],
    defaultTarget: 'E',
    constantsNote: [{ tex: 'c = 2.9979 \\times 10^{8}\\ \\mathrm{m/s}', text: 'Speed of light in vacuum' }],
    variables: [
      { key: 'E', symbol: 'E', name: 'Rest energy', unit: 'J', defaultValue: 8.98755e13, min: 0 },
      { key: 'm', symbol: 'm', name: 'Mass', unit: 'kg', defaultValue: 0.001, min: 0 },
    ],
    solve: (t, v) => {
      if (t === 'E') return v.m * C_LIGHT * C_LIGHT;
      return v.E / (C_LIGHT * C_LIGHT);
    },
  },
  {
    id: 'escape-velocity',
    name: 'Escape Velocity',
    category: 'astro',
    equation: 'v_{\\text{esc}} = \\sqrt{\\frac{2GM}{R}}',
    description: 'Minimum speed needed to escape a spherical body’s gravity without further thrust.',
    tags: ['escape', 'orbit', 'space', 'planet', 'earth', 'black hole', 'astrophysics'],
    defaultTarget: 'v',
    constantsNote: [{ tex: 'G = 6.6743 \\times 10^{-11}\\ \\mathrm{N\\,m^2/kg^2}', text: 'Gravitational constant' }],
    variables: [
      { key: 'v', symbol: 'v_{\\text{esc}}', name: 'Escape speed', unit: 'm/s', defaultValue: 11186, min: 0 },
      { key: 'M', symbol: 'M', name: 'Body mass (Earth)', unit: 'kg', defaultValue: 5.972e24, min: 0 },
      { key: 'R', symbol: 'R', name: 'Radius (Earth)', unit: 'm', defaultValue: 6.371e6, min: 0 },
    ],
    solve: (t, v) => {
      if (t === 'v') return Math.sqrt((2 * G * v.M) / v.R);
      if (t === 'M') return (v.v * v.v * v.R) / (2 * G);
      return (2 * G * v.M) / (v.v * v.v);
    },
  },
  {
    id: 'time-dilation',
    name: 'Relativistic Time Dilation',
    category: 'modern',
    equation: '\\Delta t = \\frac{\\Delta t_0}{\\sqrt{1 - \\beta^2}}',
    description: 'Elapsed time measured for a moving clock, where β = v/c is speed as a fraction of light speed.',
    tags: ['relativity', 'time', 'einstein', 'lorentz', 'speed of light'],
    defaultTarget: 'dt',
    variables: [
      { key: 'dt', symbol: '\\Delta t', name: 'Observed time', unit: 's', defaultValue: 2.294, min: 0 },
      { key: 'dt0', symbol: '\\Delta t_0', name: 'Proper time', unit: 's', defaultValue: 1, min: 0 },
      { key: 'beta', symbol: '\\beta', name: 'Speed fraction (v/c)', unit: 'c', defaultValue: 0.9, min: 0, hint: '0 to < 1' },
    ],
    solve: (t, v) => {
      const b2 = Math.min(v.beta * v.beta, 0.999999999999);
      const gamma = 1 / Math.sqrt(1 - b2);
      if (t === 'dt') return v.dt0 * gamma;
      if (t === 'dt0') return v.dt / gamma;
      return Math.sqrt(Math.max(0, 1 - Math.pow(v.dt0 / v.dt, 2)));
    },
  },
];

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
  '+': '',
};

function toSuperscript(exp: string): string {
  return exp
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] ?? ch)
    .join('');
}

export function formatNumber(n: number): string {
  if (Number.isNaN(n)) return 'No real solution';
  if (!Number.isFinite(n)) return 'Undefined';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e5 || abs < 1e-3) {
    const [mantissa, exp] = n.toExponential(4).split('e');
    return `${mantissa} × 10${toSuperscript(exp)}`;
  }
  return Number(n.toPrecision(6)).toLocaleString('en-US', { maximumFractionDigits: 6 });
}
