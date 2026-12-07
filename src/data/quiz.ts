import type { CategoryId } from '../types';

export interface QuizQuestion {
  id: number;
  category: CategoryId | 'astro';
  question: string;
  formula?: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    category: 'mechanics',
    question: 'A projectile is launched at 45° on a flat plain with no air resistance. At the very top of its arc, which statement is true?',
    formula: 'v_x = v_0\\cos\\theta, \\quad v_y = 0',
    options: [
      'Both velocity and acceleration are zero',
      'Velocity is zero, but gravity still accelerates it downward',
      'Horizontal velocity is unchanged and acceleration points downward',
      'Both horizontal velocity and vertical acceleration are zero',
    ],
    answerIndex: 2,
    explanation:
      'With no air drag, horizontal velocity stays constant at v₀cosθ. At the apex only the vertical component is momentarily zero, while gravity still accelerates the projectile downward at g.',
  },
  {
    id: 2,
    category: 'mechanics',
    question: 'If you double the speed of a car, by what factor does its kinetic energy change?',
    formula: 'K = \\tfrac{1}{2}mv^2',
    options: ['It doubles (2×)', 'It quadruples (4×)', 'It increases eightfold (8×)', 'It stays the same'],
    answerIndex: 1,
    explanation:
      'Kinetic energy depends on the square of speed: (2v)² = 4v². Doubling speed requires four times as much braking work to stop — a key reason high-speed crashes are so destructive.',
  },
  {
    id: 3,
    category: 'waves',
    question: 'In a double-slit experiment, you move the two slits closer together (decreasing d) while keeping wavelength λ fixed. What happens to the bright fringes on the screen?',
    formula: '\\Delta y = \\frac{\\lambda L}{d}',
    options: [
      'They move closer together',
      'They spread farther apart',
      'They disappear completely',
      'Their spacing does not change',
    ],
    answerIndex: 1,
    explanation:
      'Fringe spacing is inversely proportional to slit separation: Δy = λL/d. Halving d doubles the spacing between adjacent bright fringes. Try it live in the Wave Interference lab!',
  },
  {
    id: 4,
    category: 'electromagnetism',
    question: 'How does the electric field strength of a single point charge change if you triple your distance from it?',
    formula: 'E = k_e \\frac{|q|}{r^2}',
    options: [
      'It becomes 1/3 as strong',
      'It becomes 1/9 as strong',
      'It becomes 3 times stronger',
      'It becomes 9 times stronger',
    ],
    answerIndex: 1,
    explanation:
      'Coulomb’s law follows an inverse-square law. Tripling the distance r divides the field magnitude by 3² = 9.',
  },
  {
    id: 5,
    category: 'thermodynamics',
    question: 'An ideal heat engine absorbs heat from a hot reservoir and exhausts some to a cold reservoir. Why can its efficiency never reach 100% if the cold reservoir is above absolute zero?',
    formula: '\\eta_{\\max} = 1 - \\frac{T_C}{T_H}',
    options: [
      'Friction in metal parts always wastes at least 10%',
      'Energy would not be conserved at 100% efficiency',
      'The Second Law requires entropy to increase, so some heat must be rejected unless T_C = 0 K',
      'Gases cannot expand at high temperatures',
    ],
    answerIndex: 2,
    explanation:
      'Even a perfectly reversible (frictionless) Carnot engine must reject heat to keep total entropy from decreasing. Efficiency only reaches 100% in the unattainable limit T_C → 0 K.',
  },
  {
    id: 6,
    category: 'modern',
    question: 'In the photoelectric effect, shining brighter red light on a metal ejects no electrons. What change can make electrons eject?',
    formula: 'K_{\\max} = hf - \\phi',
    options: [
      'Make the red light even brighter',
      'Shine the red light for a longer time',
      'Switch to higher-frequency ultraviolet light',
      'Increase the metal’s temperature slightly',
    ],
    answerIndex: 2,
    explanation:
      'Each photon carries energy hf. If f is below the threshold frequency, individual photons lack the work function energy φ — no matter how many arrive per second. Increasing frequency raises photon energy above φ.',
  },
  {
    id: 7,
    category: 'astro',
    question: 'Two satellites orbit Earth in circular orbits. Satellite B orbits at four times the orbital radius of Satellite A. How does B’s orbital period compare to A’s?',
    formula: 'T^2 \\propto r^3',
    options: ['2 times longer', '4 times longer', '8 times longer', '16 times longer'],
    answerIndex: 2,
    explanation:
      'By Kepler’s third law, T ∝ r^(3/2). With r multiplied by 4, the period multiplies by 4^(3/2) = (√4)³ = 8.',
  },
  {
    id: 8,
    category: 'modern',
    question: 'An astronaut travels at 0.8c relative to Earth. According to the astronaut, how fast does a passing beam of light move?',
    formula: 'c = 299{,}792{,}458\\ \\text{m/s}',
    options: ['0.2c', '0.8c', '1.0c', '1.8c'],
    answerIndex: 2,
    explanation:
      'The invariance of light speed is the cornerstone of special relativity: every inertial observer measures light in vacuum at exactly c, regardless of their own motion.',
  },
];
