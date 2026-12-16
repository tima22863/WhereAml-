import { ScreenId } from '../types';

const DESKTOP_LINKS: Array<{ id: ScreenId; label: string }> = [
  { id: 'home', label: 'Головна' },
  { id: 'map', label: 'Карта' },
  { id: 'catalog', label: 'Каталог' },
  { id: 'builder', label: 'Конструктор' },
  { id: 'offline', label: 'Офлайн' },
  { id: 'panic', label: 'Я загубився' },
];

const MOBILE_TABS: Array<{ id: ScreenId; label: string; icon: string }> = [
  { id: 'home', label: 'Головна', icon: '⌂' },
  { id: 'map', label: 'Карта', icon: '🗺' },
  { id: 'catalog', label: 'Каталог', icon: '☰' },
  { id: 'offline', label: 'Офлайн', icon: '⬇' },
];

export function DesktopSidebar({
  activeScreen,
  panicTheme,
  onNavigate,
}: {
  activeScreen: ScreenId;
  panicTheme: boolean;
  onNavigate: (screen: ScreenId) => void;
}) {
  const effectiveActive = activeScreen === 'phrases' ? 'panic' : activeScreen === 'guide' ? 'builder' : activeScreen;

  return (
    <aside className={`sidebar ${panicTheme ? 'sidebar--panic' : ''}`} aria-label="Бічна навігація">
      <p className="sidebar__brand">WhereAmI?</p>
      {DESKTOP_LINKS.map((link) => (
        <button
          key={link.id}
          type="button"
          className={`sidebar__link ${effectiveActive === link.id ? 'sidebar__link--active' : ''}`}
          aria-current={effectiveActive === link.id ? 'page' : undefined}
          onClick={() => onNavigate(link.id)}
        >
          {link.label}
        </button>
      ))}
    </aside>
  );
}

export function MobileBottomBar({
  activeScreen,
  panicTheme,
  onNavigate,
}: {
  activeScreen: ScreenId;
  panicTheme: boolean;
  onNavigate: (screen: ScreenId) => void;
}) {
  return (
    <nav className={`bottom-bar ${panicTheme ? 'bottom-bar--panic' : ''}`} aria-label="Нижня навігація">
      {MOBILE_TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`bottom-bar__btn ${activeScreen === tab.id ? 'bottom-bar__btn--active' : ''}`}
          aria-current={activeScreen === tab.id ? 'page' : undefined}
          onClick={() => onNavigate(tab.id)}
        >
          <span aria-hidden="true">{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
