import { useEffect, useRef, useState } from 'react';
import '../../styles/intro-terminal.css';

const INTRO_DURATION_MS = 5000;
const EXIT_DURATION_MS = 250;

export default function IntroTerminal() {
  const [active, setActive] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const skipRef = useRef<HTMLButtonElement>(null);
  const dismissRef = useRef<() => void>(() => {});

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('terminal-intro-active')) return;

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setActive(true);
    const previousFocus = document.activeElement;
    const content = document.getElementById('portfolio-content');
    const wasInert = content?.inert ?? false;
    if (content) content.inert = true;
    let done = false;
    let exitTimer: ReturnType<typeof setTimeout>;

    const unlock = () => {
      root.classList.remove('terminal-intro-active', 'terminal-intro-revealing');
      if (content) content.inert = wasInert;
    };

    const remove = () => {
      const hadFocus = document.activeElement === skipRef.current;
      unlock();
      setActive(false);
      if (hadFocus) {
        if (previousFocus instanceof HTMLElement && previousFocus !== document.body) {
          previousFocus.focus({ preventScroll: true });
        } else content?.focus({ preventScroll: true });
      }
    };

    const finish = (immediate = false) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      setLeaving(true);
      root.classList.add('terminal-intro-revealing');
      if (immediate || reduce) remove();
      else exitTimer = setTimeout(remove, EXIT_DURATION_MS);
    };

    dismissRef.current = () => finish(true);
    const timer = setTimeout(() => finish(), INTRO_DURATION_MS - (reduce ? 0 : EXIT_DURATION_MS));
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish(true);
      if (event.key === 'Tab' && !done) {
        event.preventDefault();
        skipRef.current?.focus();
      }
    };
    const onPageHide = () => {
      finish(true);
      clearTimeout(exitTimer);
      unlock();
    };

    document.addEventListener('keydown', onKeydown);
    window.addEventListener('pagehide', onPageHide);

    return () => {
      clearTimeout(timer);
      clearTimeout(exitTimer);
      document.removeEventListener('keydown', onKeydown);
      window.removeEventListener('pagehide', onPageHide);
      unlock();
    };
  }, []);

  useEffect(() => {
    if (active) skipRef.current?.focus({ preventScroll: true });
  }, [active]);

  return (
    <section id="terminal-intro" className={leaving ? 'is-leaving' : ''} aria-label="Bienvenida al portafolio" lang="es">
      <div className="intro-shell">
        <header className="intro-identity">
          <span className="intro-brand-mark" aria-hidden="true">✦</span>
          <div>
            <p className="intro-name">Darlynzen</p>
            <p className="intro-role">Software Developer</p>
          </div>
        </header>
        <div aria-hidden="true">
          <div className="intro-terminal-fallback">
            <span className="intro-terminal-line intro-command"> npm install darlynzen.portfolio</span>
            <span className="intro-terminal-line intro-output">✓ Updating design...</span>
            <span className="intro-terminal-line intro-output">✓ Verifying data...</span>
            <span className="intro-terminal-line intro-output">✓ Installing dependencies...</span>
            <span className="intro-terminal-line intro-output">
              <span>ℹ Updated 1 file:</span>
              <span className="intro-updated-file">- lib/theme.ts</span>
            </span>
            <span className="intro-terminal-line intro-success">
              <span>Success! Project initialization completed</span>
            </span>
          </div>
        </div>
        <p className="intro-sr-only" role="status">Bienvenido al portafolio de Darlynzen. La introducción dura cinco segundos.</p>
        <div className="intro-footer">
          <button ref={skipRef} type="button" onClick={() => dismissRef.current()}>Saltar</button>
        </div>
      </div>
    </section>
  );
}
