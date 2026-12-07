import { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { LabSection } from './components/LabSection';
import { TopicsSection } from './components/TopicsSection';
import { FormulaExplorer } from './components/FormulaExplorer';
import { ConstantsSection } from './components/ConstantsSection';
import { QuizSection } from './components/QuizSection';
import { Footer } from './components/Footer';
import { FORMULAS } from './data/formulas';
import type { CategoryId, LabId } from './types';

type FormulaFilter = CategoryId | 'all';

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export default function App() {
  const [activeLab, setActiveLab] = useState<LabId>('projectile');
  const [formulaCategory, setFormulaCategory] = useState<FormulaFilter>('all');
  const [selectedFormulaId, setSelectedFormulaId] = useState<string>(FORMULAS[0].id);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const focusFormulaSearch = useCallback(() => {
    scrollToSection('formulas');
    // Wait briefly so smooth scrolling is underway before focusing without an abrupt jump
    window.setTimeout(() => {
      searchRef.current?.focus({ preventScroll: true });
      searchRef.current?.select();
    }, 350);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        focusFormulaSearch();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusFormulaSearch]);

  const openLab = useCallback((lab: LabId) => {
    setActiveLab(lab);
    requestAnimationFrame(() => scrollToSection('lab'));
  }, []);

  const practiceFormulas = useCallback((category: CategoryId) => {
    const first = FORMULAS.find((f) => f.category === category);
    if (first) setSelectedFormulaId(first.id);
    setFormulaCategory(category);
    requestAnimationFrame(() => scrollToSection('formulas'));
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[#060913] text-slate-100">
      <a
        href="#lab"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Skip to interactive lab
      </a>
      <Navbar onSearchClick={focusFormulaSearch} />
      <Hero onOpenLab={() => setActiveLab('projectile')} />
      <main>
        <LabSection activeLab={activeLab} onLabChange={setActiveLab} />
        <TopicsSection onOpenLab={openLab} onPracticeFormulas={practiceFormulas} />
        <FormulaExplorer
          searchRef={searchRef}
          categoryFilter={formulaCategory}
          onCategoryFilterChange={setFormulaCategory}
          selectedId={selectedFormulaId}
          onSelectFormula={setSelectedFormulaId}
        />
        <ConstantsSection />
        <QuizSection />
      </main>
      <Footer />
    </div>
  );
}
