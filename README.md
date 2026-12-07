# Physics Hub

An interactive physics learning website built for curious minds, students, and educators — explore the laws of the universe by experimenting with them directly in your browser.

## Features

### Interactive Laboratory (HTML5 Canvas)
- **Projectile Motion** — Launch speed, angle, platform height, Earth/Moon/Mars/Jupiter or custom gravity, optional quadratic air drag with a vacuum comparison path, live `vx`/`vy` vector decomposition, and auto-scaling camera with predicted range, max height, and flight time.
- **Orbital Gravity Sandbox** — Symplectic Velocity-Verlet N-body integrator. Single-click drops a body into a circular orbit; drag to aim custom velocities with a live predicted trajectory and circular/escape speed readout. Includes elliptical comet, momentum-conserving mergers, mutual gravity, and the periodic three-body **figure-eight** solution.
- **Wave Interference** — Real-time 2D ripple superposition with 1, 2, 3, or 5 coherent sources, wavelength, source spacing, progressive phase shift, a time-averaged intensity map, and a detector screen with measured fringe spacing.
- **Electric Fields** — Click to place positive/negative charges or drag existing ones. RK2-traced field lines with direction arrows, potential heatmap with marching-squares equipotential contours, vector grid, animated flow tracers, presets (dipole, like charges, parallel plates, quadrupole), and a live hover probe in N/C and V.

### Formula Explorer
- **22 essential equations** across Mechanics, Electromagnetism, Waves & Optics, Thermodynamics, Modern Physics, and Astrophysics.
- Solve for **any variable** with instant SI-unit results, clean scientific notation, domain validation (e.g. total internal reflection), and one-click copy.
- Live keyword search with **`Ctrl/⌘ + K`** shortcut and category filters.

### Topic Guides
- Six branch deep-dives with core concepts, governing equations rendered in **KaTeX**, real-world applications, and direct links into the matching simulation or formula category.

### Physical Constants & Concept Quiz
- **16 CODATA fundamental constants** with SI-exact badges, filtering, and click-to-copy numeric values.
- **8-question conceptual quiz** with instant feedback, physics explanations, score summary, per-question review, and retake.

## Tech Stack

- **React 19** + **TypeScript** (strict mode)
- **Vite 6** — fast dev server, code-split simulation bundles, vendor chunking
- **Tailwind CSS 3** — responsive cosmic-lab UI with reduced-motion support
- **KaTeX** — bundled locally for crisp mathematical typesetting
- **Lucide React** — icon set

No backend or API keys are required; every simulation runs locally on the client.

## Getting Started

Requires **Node.js 22+** (uses native TypeScript type stripping for the verification script).

```bash
npm install
npm run dev       # Starts Vite on http://localhost:5173 (bound to 0.0.0.0)
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server with HMR |
| `npm run build` | Type-check (`tsc -b`) and build production assets to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Run TypeScript project checks |
| `npm run verify` | Round-trip test all formula solvers, formatting, KaTeX strings, and JSX TeX props |
| `npm test` | Run `verify` followed by a full production build |

## Run Locally from GitHub

```bash
git clone https://github.com/PANAKJ2409/PHYSICS-HUB.git
cd PHYSICS-HUB
npm install
npm run dev
```

Open `http://localhost:5173`. To create an optimized static build, run `npm run build` — the output in `dist/` works on any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages).

## Host Free on GitHub Pages

This repository includes `.github/workflows/deploy.yml`, which builds and publishes `dist/` automatically whenever `main` is updated.

> **Note:** On GitHub Free, GitHub Pages requires a **public** repository (**Settings → General → Danger Zone → Change visibility → Public**). For private repos on free plans, use Netlify, Vercel, or Cloudflare Pages (`npm run build`, output folder `dist`).

1. Merge your changes into the `main` branch on GitHub.
2. In the GitHub repo, open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions** (not “Deploy from a branch”).
4. Push to `main` (or open **Actions → Deploy to GitHub Pages → Run workflow**).
5. Once the workflow finishes, your site is live at **`https://panakj2409.github.io/PHYSICS-HUB/`** (the exact URL also appears in the workflow summary).

Pull requests against `main` also run `.github/workflows/ci.yml` (`npm test`).

## Project Structure

```text
src/
  App.tsx                    # Page composition, Ctrl/⌘+K shortcut, cross-section navigation
  components/
    Navbar.tsx, Hero.tsx     # Sticky scroll-spy nav, interactive particle hero
    HeroCanvas.tsx           # Mouse-reactive constellation field (pauses off-screen)
    LabSection.tsx           # Lazy-loaded simulation tabs
    TopicsSection.tsx        # Branch cards + accessible deep-dive modal
    FormulaExplorer.tsx      # Searchable formula library + live any-variable solver
    ConstantsSection.tsx     # Searchable CODATA constants with copy-to-clipboard
    QuizSection.tsx          # Interactive concept quiz with review
    TeX.tsx                  # Safe memoized KaTeX renderer
    ui/Controls.tsx          # Sliders, toggles, pill groups, telemetry cards
  hooks/useCanvas.ts         # DPR-aware ResizeObserver canvas loop + IntersectionObserver
  sims/                      # ProjectileSim, OrbitSim, WaveSim, ElectricFieldSim
  data/                      # Formulas, topics, constants, quiz questions
scripts/
  verify-formulas.mjs        # Automated solver round-trip & KaTeX validation (442 checks)
```
