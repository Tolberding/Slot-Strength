import React, { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Rates from './components/Rates';
import Funnel, { type FunnelPath, type FunnelPreset } from './components/Funnel';
import Footer from './components/Footer';

const FUNNEL_ID = 'join';
const PATHS: FunnelPath[] = ['founding', 'hourly', 'trainer', 'investor'];
const LEGACY: Record<string, FunnelPath> = { member: 'hourly' }; // old #member links (the member waitlist)

/** #founding, #hourly, #trainer and #investor deep-link straight into a path (e.g. from the deck). */
const pathFromHash = (): FunnelPath | null => {
  const h = window.location.hash.replace('#', '');
  return (PATHS as string[]).includes(h) ? (h as FunnelPath) : LEGACY[h] ?? null;
};

const App: React.FC = () => {
  const [path, setPath] = useState<FunnelPath>(() => pathFromHash() ?? 'founding');
  const [preset, setPreset] = useState<FunnelPreset>({});

  const goToFunnel = useCallback((next: FunnelPath, p?: FunnelPreset) => {
    setPath(next);
    if (p) setPreset(p);
    // Wait a frame so the chosen form is rendered before scrolling to it.
    requestAnimationFrame(() => document.getElementById(FUNNEL_ID)?.scrollIntoView({ behavior: 'smooth' }));
  }, []);

  useEffect(() => {
    const initial = pathFromHash();
    if (initial) goToFunnel(initial);
    const onHash = () => {
      const p = pathFromHash();
      if (p) goToFunnel(p);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [goToFunnel]);

  return (
    <>
      <Header onJoinClick={() => goToFunnel('founding')} onInvestorClick={() => goToFunnel('investor')} />
      <main>
        <Hero onPick={goToFunnel} />
        <Rates onPick={(p) => goToFunnel(p)} />
        <Funnel id={FUNNEL_ID} path={path} onPathChange={setPath} preset={preset} />
      </main>
      <Footer />
    </>
  );
};

export default App;
