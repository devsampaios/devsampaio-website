import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from '../Logo/Logo';
import Launcher, { type LauncherKind } from '../Launcher/Launcher';

type Tab =
  | { kind: 'link'; to: string; id: string; text: string; icon: string }
  | { kind: 'launcher'; launcher: LauncherKind; id: string; text: string; icon: string };

// Bottom tab bar (mobile). Home sections scroll; Projects and Games open the picker.
const tabItems: Tab[] = [
  { kind: 'link', to: '/#home', id: 'home', text: 'Home', icon: 'fas fa-home' },
  { kind: 'link', to: '/#experience', id: 'experience', text: 'Work', icon: 'fas fa-briefcase' },
  { kind: 'link', to: '/#skills', id: 'skills', text: 'Stack', icon: 'fas fa-layer-group' },
  { kind: 'launcher', launcher: 'projects', id: 'projects', text: 'Projects', icon: 'fas fa-folder-open' },
  { kind: 'launcher', launcher: 'games', id: 'games', text: 'Games', icon: 'fas fa-gamepad' },
];

const HOME_SECTIONS = ['home', 'experience', 'skills', 'projects', 'games', 'contact'];

/** The highlighted tab: the current tool/game route, otherwise the home section in view. */
const useActiveSection = () => {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [section, setSection] = useState('home');

  useEffect(() => {
    if (!isHome) return;

    const elements = HOME_SECTIONS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setSection(visible.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  if (pathname.startsWith('/projects')) return 'projects';
  if (pathname.startsWith('/games')) return 'games';
  return isHome ? section : '';
};

const Header = () => {
  const location = useLocation();
  const section = useActiveSection();
  const [launcher, setLauncher] = useState<LauncherKind | null>(null);

  const closeLauncher = useCallback(() => setLauncher(null), []);
  const toggleLauncher = (kind: LauncherKind) => setLauncher((current) => (current === kind ? null : kind));

  // Navigating anywhere closes the picker.
  useEffect(() => {
    setLauncher(null);
  }, [location.key]);

  const active = launcher ?? section;

  return (
    <>
      <header className='navBar'>
        <div className='container navInner'>
          <Link to='/' className='navBrand' aria-label='DevSampaio home'>
            <Logo />
          </Link>

          <nav className='navLinks' aria-label='Primary'>
            <Link to='/#experience' className={`navLink ${active === 'experience' ? 'isCurrent' : ''}`}>Experience</Link>
            <Link to='/#skills' className={`navLink ${active === 'skills' ? 'isCurrent' : ''}`}>Skills</Link>
            {(['projects', 'games'] as const).map((kind) => (
              <button
                key={kind}
                type='button'
                className={`navLink ${active === kind ? 'isCurrent' : ''}`}
                aria-haspopup='dialog'
                aria-expanded={launcher === kind}
                onClick={() => toggleLauncher(kind)}
              >
                {kind === 'projects' ? 'Projects' : 'Games'}
                <i className='fas fa-chevron-down' aria-hidden='true' />
              </button>
            ))}
          </nav>

          <Link to='/#contact' className='btn btnPrimary navCta'>
            Let's talk <i className='fas fa-arrow-right' aria-hidden='true' />
          </Link>

          <Link
            to='/#contact'
            className={`navContactMobile ${active === 'contact' ? 'isActive' : ''}`}
            aria-label="Contact — let's talk"
          >
            <i className='fas fa-paper-plane' aria-hidden='true' />
          </Link>
        </div>
      </header>

      <nav className='tabBar' aria-label='Sections'>
        {tabItems.map((tab) => {
          const isActive = active === tab.id;
          const inner = (
            <>
              <span className='tabBarIcon'>
                <i className={tab.icon} aria-hidden='true' />
              </span>
              <span className='tabBarLabel'>{tab.text}</span>
            </>
          );

          if (tab.kind === 'launcher') {
            return (
              <button
                key={tab.id}
                type='button'
                className={`tabBarItem ${isActive ? 'isActive' : ''}`}
                aria-haspopup='dialog'
                aria-expanded={launcher === tab.launcher}
                onClick={() => toggleLauncher(tab.launcher)}
              >
                {inner}
              </button>
            );
          }

          return (
            <Link
              key={tab.id}
              to={tab.to}
              className={`tabBarItem ${isActive ? 'isActive' : ''}`}
              aria-current={isActive ? 'location' : undefined}
              onClick={closeLauncher}
            >
              {inner}
            </Link>
          );
        })}
      </nav>

      <Launcher kind={launcher} onClose={closeLauncher} />
    </>
  );
};

export default Header;
