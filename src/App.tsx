import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AppProviders } from './lib/context';
import { asset } from './lib/supabase';
import Core3D, { type PerfMode } from './components/Core3D';
import Nav from './components/Nav';
import { Cursor, Scene } from './components/ui';
import { About, Contact, Downloads, Footer, Gallery, Hero, Projects, Skills } from './components/Sections';
import MessageCentre from './components/MessageCentre';
import AdminPanel from './components/AdminPanel';

const read = <T extends string>(k: string, ok: T[], d: T): T => {
  try {
    const v = localStorage.getItem(k) as T | null;
    return v && ok.includes(v) ? v : d;
  } catch {
    return d;
  }
};
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* storage can be blocked */
  }
};

const VIDEO = (n: string) => asset(`assets/videos/${n}.mp4`);

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => read('man-theme', ['dark', 'light'], 'dark'));
  const [mode, setMode] = useState<PerfMode>(() => read('man-perf', ['eco', 'auto', 'high'], 'auto'));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#07060b' : '#f6f4f8');
    write('man-theme', theme);
  }, [theme]);
  useEffect(() => write('man-perf', mode), [mode]);

  // Refresh trigger positions once media has loaded / layout shifts.
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 1200);
    const f = () => ScrollTrigger.refresh();
    window.addEventListener('load', f);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('load', f);
      gsap.killTweensOf('*');
    };
  }, []);

  return (
    <AppProviders>
      <Core3D mode={mode} />
      <Cursor />
      <Nav theme={theme} onTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} mode={mode} onMode={setMode} />
      <main id="home">
        <Scene video={VIDEO('hero-ai')} bare className="hero-scene">
          <Hero />
        </Scene>
        <Scene video={VIDEO('about-developer')}>
          <About />
          <Skills />
        </Scene>
        <Scene video={VIDEO('projects-workstation')}>
          <Projects />
        </Scene>
        <Scene video={VIDEO('gallery-workspace')}>
          <Downloads />
          <Gallery />
        </Scene>
        <Scene video={VIDEO('contact-network')}>
          <Contact />
          <MessageCentre />
          <AdminPanel />
        </Scene>
      </main>
      <Footer />
    </AppProviders>
  );
}
