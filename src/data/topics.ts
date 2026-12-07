import type { CategoryId, LabId } from '../types';

export interface Topic {
  id: CategoryId;
  formulaCategory: CategoryId;
  title: string;
  tagline: string;
  overview: string;
  previewEquation: string;
  highlights: string[];
  concepts: { title: string; detail: string }[];
  equations: { name: string; tex: string; meaning: string }[];
  applications: string[];
  labId?: LabId;
  labLabel?: string;
  accent: {
    text: string;
    border: string;
    bg: string;
    glow: string;
    gradient: string;
  };
}

export const TOPICS: Topic[] = [
  {
    id: 'mechanics',
    formulaCategory: 'mechanics',
    title: 'Classical Mechanics',
    tagline: 'Motion, forces, energy, and the dance of orbiting worlds.',
    overview:
      'Classical mechanics describes how objects move under the influence of forces — from a thrown ball to planets orbiting a star. Built on Newton’s laws and the conservation of energy, momentum, and angular momentum, it remains the foundation of engineering and astrophysics.',
    previewEquation: '\\vec{F} = m\\vec{a}',
    highlights: ["Newton's three laws", 'Conservation of energy', 'Orbital dynamics'],
    concepts: [
      {
        title: 'Kinematics',
        detail: 'Describes motion through position, velocity, and acceleration without asking what causes it.',
      },
      {
        title: 'Dynamics & Forces',
        detail: 'Connects motion to its causes: net force produces acceleration, and forces come in action–reaction pairs.',
      },
      {
        title: 'Work & Energy',
        detail: 'Work transfers energy. In an isolated system without non-conservative losses, total mechanical energy stays constant.',
      },
      {
        title: 'Momentum & Collisions',
        detail: 'Total linear momentum is conserved whenever net external force is zero, governing rockets and collisions.',
      },
      {
        title: 'Gravitation & Orbits',
        detail: 'An orbit is perpetual free fall: tangential speed keeps a body missing the object it falls toward.',
      },
    ],
    equations: [
      { name: 'Second Law of Motion', tex: '\\sum \\vec{F} = \\frac{d\\vec{p}}{dt} = m\\vec{a}', meaning: 'Net force changes momentum at rate ma for constant mass.' },
      { name: 'Work–Energy Theorem', tex: 'W_{\\text{net}} = \\Delta K = \\tfrac{1}{2}mv^2 - \\tfrac{1}{2}mu^2', meaning: 'Net work equals the change in kinetic energy.' },
      { name: 'Universal Gravitation', tex: 'F = G\\frac{m_1 m_2}{r^2}', meaning: 'Gravity weakens with the square of separation distance.' },
      { name: "Kepler's Third Law", tex: 'T^2 = \\frac{4\\pi^2}{GM}a^3', meaning: 'Orbital period squared scales with semi-major axis cubed.' },
    ],
    applications: ['Satellite navigation & spaceflight', 'Vehicle crash safety design', 'Structural & civil engineering', 'Robotics and biomechanics'],
    labId: 'projectile',
    labLabel: 'Launch Projectile Lab',
    accent: {
      text: 'text-cyan-300',
      border: 'hover:border-cyan-400/40',
      bg: 'bg-cyan-400/10',
      glow: 'from-cyan-500/20',
      gradient: 'from-cyan-400 to-sky-500',
    },
  },
  {
    id: 'electromagnetism',
    formulaCategory: 'electromagnetism',
    title: 'Electromagnetism',
    tagline: 'Charges, fields, circuits, and the nature of light itself.',
    overview:
      'Electromagnetism unifies electricity and magnetism into a single fundamental interaction. Stationary charges create electric fields, moving charges create magnetic fields, and changing fields propagate through space as electromagnetic waves — including visible light.',
    previewEquation: '\\nabla \\cdot \\vec{E} = \\frac{\\rho}{\\varepsilon_0}',
    highlights: ['Electric & magnetic fields', 'Circuits and power', "Maxwell's equations"],
    concepts: [
      {
        title: 'Electric Charge & Coulomb’s Law',
        detail: 'Like charges repel and opposite charges attract with an inverse-square force.',
      },
      {
        title: 'Electric Field & Potential',
        detail: 'A charge fills space with a field; field lines show force direction while potential describes energy per unit charge.',
      },
      {
        title: 'Current, Voltage & Resistance',
        detail: 'Voltage drives charge flow through resistance, transferring energy in circuits.',
      },
      {
        title: 'Magnetism & Induction',
        detail: 'Magnetic forces act perpendicular to moving charges; changing magnetic flux induces an EMF.',
      },
      {
        title: 'Electromagnetic Waves',
        detail: 'Oscillating electric and magnetic fields self-propagate at the speed of light.',
      },
    ],
    equations: [
      { name: "Coulomb's Law", tex: '\\vec{F} = \\frac{1}{4\\pi\\varepsilon_0}\\frac{q_1 q_2}{r^2}\\hat{r}', meaning: 'Electrostatic force between point charges.' },
      { name: "Gauss's Law", tex: '\\oint \\vec{E}\\cdot d\\vec{A} = \\frac{Q_{\\text{enc}}}{\\varepsilon_0}', meaning: 'Electric flux through a closed surface measures enclosed charge.' },
      { name: "Faraday's Law", tex: '\\mathcal{E} = -\\frac{d\\Phi_B}{dt}', meaning: 'A changing magnetic flux induces voltage.' },
      { name: "Ohm's Law", tex: 'V = IR', meaning: 'Relates voltage, current, and resistance in ohmic conductors.' },
    ],
    applications: ['Electric motors & power grids', 'MRI medical imaging', 'Wireless communications', 'Semiconductors & computing'],
    labId: 'electric',
    labLabel: 'Open Electric Field Lab',
    accent: {
      text: 'text-amber-300',
      border: 'hover:border-amber-400/40',
      bg: 'bg-amber-400/10',
      glow: 'from-amber-500/20',
      gradient: 'from-amber-400 to-orange-500',
    },
  },
  {
    id: 'waves',
    formulaCategory: 'waves',
    title: 'Waves & Optics',
    tagline: 'Oscillations, interference, diffraction, and how light behaves.',
    overview:
      'Waves transport energy and information without transporting matter overall. From sound in air to light from distant galaxies, waves share universal behaviors: reflection, refraction, interference, and diffraction — all captured by the superposition principle.',
    previewEquation: '\\psi = A\\sin(kx - \\omega t + \\phi)',
    highlights: ['Superposition & interference', 'Reflection & refraction', 'The EM spectrum'],
    concepts: [
      {
        title: 'Wave Parameters',
        detail: 'Amplitude sets intensity, wavelength measures spatial repetition, and frequency sets pitch or color.',
      },
      {
        title: 'Superposition & Interference',
        detail: 'Overlapping waves add algebraically, creating bright antinodes where in phase and dark nodes where out of phase.',
      },
      {
        title: 'Standing Waves & Resonance',
        detail: 'Waves reflecting in bounded media interfere to form fixed nodes and antinodes at natural frequencies.',
      },
      {
        title: 'Geometric Optics',
        detail: 'Light reflects at equal angles and bends according to refractive indices when entering new media.',
      },
      {
        title: 'Diffraction',
        detail: 'Waves spread around obstacles and through slits, most strongly when openings match the wavelength.',
      },
    ],
    equations: [
      { name: 'Wave Equation', tex: 'v = f\\lambda', meaning: 'Connects propagation speed, frequency, and wavelength.' },
      { name: 'Double-Slit Fringes', tex: 'd\\sin\\theta = m\\lambda', meaning: 'Condition for constructive interference maxima.' },
      { name: "Snell's Law", tex: 'n_1\\sin\\theta_1 = n_2\\sin\\theta_2', meaning: 'Governs refraction at an interface.' },
      { name: 'Doppler Effect (sound)', tex: "f' = f\\frac{v \\pm v_o}{v \\mp v_s}", meaning: 'Observed frequency shifts with relative motion.' },
    ],
    applications: ['Fiber-optic internet', 'Noise-cancelling headphones', 'Holography & interferometry', 'Camera & telescope lens design'],
    labId: 'waves',
    labLabel: 'Run Wave Interference Lab',
    accent: {
      text: 'text-violet-300',
      border: 'hover:border-violet-400/40',
      bg: 'bg-violet-400/10',
      glow: 'from-violet-500/20',
      gradient: 'from-violet-400 to-fuchsia-500',
    },
  },
  {
    id: 'thermodynamics',
    formulaCategory: 'thermodynamics',
    title: 'Thermodynamics',
    tagline: 'Heat, entropy, engines, and the statistical arrow of time.',
    overview:
      'Thermodynamics studies energy in bulk matter: temperature, heat, work, and entropy. Its four laws set absolute limits on what machines can do — explaining why heat flows from hot to cold and why no engine can ever be 100% efficient.',
    previewEquation: '\\Delta S_{\\text{univ}} \\ge 0',
    highlights: ['Laws of thermodynamics', 'Entropy & disorder', 'Heat engines & gases'],
    concepts: [
      {
        title: 'Temperature & Thermal Equilibrium',
        detail: 'Temperature tracks average microscopic kinetic energy; systems in contact exchange heat until temperatures match.',
      },
      {
        title: 'First Law (Energy)',
        detail: 'Internal energy changes by heat added minus work done by the system — energy conservation for thermal systems.',
      },
      {
        title: 'Second Law & Entropy',
        detail: 'Total entropy of an isolated system never decreases, defining the direction of spontaneous processes.',
      },
      {
        title: 'Kinetic Theory of Gases',
        detail: 'Gas pressure emerges from countless molecular collisions against container walls.',
      },
      {
        title: 'Heat Transfer',
        detail: 'Energy moves by conduction, convection, and electromagnetic radiation.',
      },
    ],
    equations: [
      { name: 'First Law', tex: '\\Delta U = Q - W', meaning: 'Change in internal energy equals heat in minus work out.' },
      { name: 'Ideal Gas Law', tex: 'PV = N k_B T = nRT', meaning: 'Macroscopic state equation for dilute gases.' },
      { name: 'Carnot Efficiency', tex: '\\eta_{\\max} = 1 - \\frac{T_C}{T_H}', meaning: 'Maximum theoretical efficiency between hot and cold reservoirs.' },
      { name: 'Boltzmann Entropy', tex: 'S = k_B \\ln \\Omega', meaning: 'Links entropy to the number of microscopic arrangements Ω.' },
    ],
    applications: ['Refrigeration & heat pumps', 'Power plants & jet engines', 'Climate & atmospheric science', 'Battery thermal management'],
    accent: {
      text: 'text-rose-300',
      border: 'hover:border-rose-400/40',
      bg: 'bg-rose-400/10',
      glow: 'from-rose-500/20',
      gradient: 'from-rose-400 to-orange-500',
    },
  },
  {
    id: 'modern',
    formulaCategory: 'modern',
    title: 'Relativity & Quantum',
    tagline: 'Spacetime, quanta, and physics at extreme scales.',
    overview:
      'At very high speeds and very small scales, classical intuition gives way to modern physics. Special and general relativity reshape space, time, and gravity, while quantum mechanics reveals a probabilistic world of discrete energy levels and wave–particle duality.',
    previewEquation: 'E = hf \\quad \\cdot \\quad E = mc^2',
    highlights: ['Spacetime & time dilation', 'Wave–particle duality', 'Quantized energy levels'],
    concepts: [
      {
        title: 'Special Relativity',
        detail: 'Light speed is invariant for all observers, producing time dilation, length contraction, and mass–energy equivalence.',
      },
      {
        title: 'General Relativity',
        detail: 'Gravity is the curvature of four-dimensional spacetime caused by mass and energy.',
      },
      {
        title: 'Quantization & Photons',
        detail: 'Light arrives in discrete packets called photons whose energy is proportional to frequency.',
      },
      {
        title: 'Wave–Particle Duality',
        detail: 'Electrons and photons exhibit both wave interference and particle-like detection.',
      },
      {
        title: 'Uncertainty Principle',
        detail: 'Position and momentum cannot both be known to arbitrary precision simultaneously.',
      },
    ],
    equations: [
      { name: 'Lorentz Factor', tex: '\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}}', meaning: 'Scales time dilation and relativistic momentum.' },
      { name: 'Mass–Energy', tex: 'E_0 = mc^2', meaning: 'Mass is a concentrated form of rest energy.' },
      { name: 'de Broglie Wavelength', tex: '\\lambda = \\frac{h}{p}', meaning: 'Every moving particle has an associated matter wavelength.' },
      { name: 'Heisenberg Uncertainty', tex: '\\Delta x\\,\\Delta p \\ge \\frac{\\hbar}{2}', meaning: 'Fundamental limit on joint measurement precision.' },
    ],
    applications: ['GPS relativistic clock corrections', 'Lasers & LEDs', 'Semiconductor transistors', 'Nuclear energy & PET scans'],
    accent: {
      text: 'text-emerald-300',
      border: 'hover:border-emerald-400/40',
      bg: 'bg-emerald-400/10',
      glow: 'from-emerald-500/20',
      gradient: 'from-emerald-400 to-teal-500',
    },
  },
  {
    id: 'astro',
    formulaCategory: 'astro',
    title: 'Astrophysics & Cosmos',
    tagline: 'Stars, galaxies, black holes, and the expanding universe.',
    overview:
      'Astrophysics applies every branch of physics to the cosmos. By decoding starlight spectra, modeling gravitational dynamics, and measuring cosmic expansion, we reconstruct 13.8 billion years of cosmic history from quantum fluctuations to galaxy clusters.',
    previewEquation: 'v_{\\text{esc}} = \\sqrt{\\frac{2GM}{R}}',
    highlights: ['Stellar life cycles', 'Black holes & spacetime', 'Cosmology & expansion'],
    concepts: [
      {
        title: 'Stellar Physics',
        detail: 'Stars shine by balancing gravity with pressure from nuclear fusion in their cores.',
      },
      {
        title: 'Orbital & Escape Mechanics',
        detail: 'Escape speed is √2 times circular orbital speed at any radius from a spherical mass.',
      },
      {
        title: 'Black Holes',
        detail: 'When mass is compressed inside its Schwarzschild radius, not even light can escape.',
      },
      {
        title: 'Cosmic Expansion',
        detail: 'Distant galaxies recede at speeds proportional to distance, described by the Hubble–Lemaître law.',
      },
      {
        title: 'Dark Matter & Dark Energy',
        detail: 'Galaxy rotation and accelerated expansion reveal unseen components dominating the universe’s energy budget.',
      },
    ],
    equations: [
      { name: 'Escape Velocity', tex: 'v_{\\text{esc}} = \\sqrt{\\frac{2GM}{R}}', meaning: 'Minimum speed to escape gravity without further propulsion.' },
      { name: 'Schwarzschild Radius', tex: 'r_s = \\frac{2GM}{c^2}', meaning: 'Event-horizon radius of a non-rotating black hole.' },
      { name: 'Hubble–Lemaître Law', tex: 'v = H_0 d', meaning: 'Recession speed grows linearly with cosmic distance.' },
      { name: 'Stefan–Boltzmann Law', tex: 'L = 4\\pi R^2 \\sigma T^4', meaning: 'A star’s luminosity scales steeply with surface temperature.' },
    ],
    applications: ['Exoplanet discovery', 'Gravitational-wave astronomy', 'Deep-space mission design', 'Cosmic microwave background mapping'],
    labId: 'orbit',
    labLabel: 'Enter Gravity Sandbox',
    accent: {
      text: 'text-sky-300',
      border: 'hover:border-sky-400/40',
      bg: 'bg-sky-400/10',
      glow: 'from-sky-500/20',
      gradient: 'from-sky-400 to-indigo-500',
    },
  },
];
