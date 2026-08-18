'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Icon } from './Icon';
import { useDemo } from './DemoProvider';
import BrandLogo from './BrandLogo';
import WorkflowProgress from './WorkflowProgress';

const nav = [
  ['/overview', 'Обзор', 'home'],
  ['/requests', 'Заявки', 'inbox'],
  ['/monitoring', 'Мониторинг', 'signal'],
  ['/situation-center', 'Ситуационный центр', 'target'],
  ['/documents', 'Сотрудники', 'users']
];

export default function AppShell({ children, dark = false }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { resetDemo } = useDemo();

  return (
    <div className={`app-shell ${dark ? 'theme-dark' : ''}`}>
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand-wrap">
          <Link href="/overview" className="brand" onClick={() => setMobileOpen(false)} aria-label="QALA — на главную">
            <BrandLogo />
          </Link>
          <div className="brand-caption">Единая цифровая среда<br/>городских служб</div>
        </div>

        <nav className="nav-list">
          {nav.map(([href, label, icon]) => (
            <Link key={href} href={href} className={`nav-item ${pathname === href ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              <Icon name={icon} size={19}/><span>{label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-spacer"/>
        <div className="nav-secondary">
          <Link href="/settings" className={`nav-item ${pathname === '/settings' ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
            <Icon name="settings" size={19}/><span>Настройки</span>
          </Link>
        </div>

        <div className="weather-card weather-card-simple">
          <span className="weather-icon"><Icon name="sun" size={22}/></span>
          <div className="weather-copy">
            <strong>Астана</strong>
            <div className="weather-temp"><b>+18°C</b><span>Ясно</span></div>
            <small>Демо-погода</small>
          </div>
        </div>
        <button className="reset-demo" onClick={resetDemo}>Сбросить демо</button>
      </aside>

      {mobileOpen && <button className="scrim" aria-label="Закрыть меню" onClick={() => setMobileOpen(false)}/>} 

      <main className="main-area">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <div className="page-wrap">{children}</div>
      </main>
      <WorkflowProgress />
    </div>
  );
}

function Topbar({ onMenu }) {
  return (
    <header className="topbar">
      <button className="mobile-menu" onClick={onMenu} aria-label="Открыть меню"><Icon name="menu"/></button>
      <div className="top-search"><Icon name="search" size={18}/><input aria-label="Поиск" placeholder="Поиск по системе..."/><kbd>⌘K</kbd></div>
      <div className="top-actions">
        <button className="icon-button notification" aria-label="Уведомления"><Icon name="bell"/><span>3</span></button>
        <button className="user-menu"><span className="profile-avatar" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#E8EEF7"/><circle cx="20" cy="15" r="7" fill="#D1A27E"/><path d="M11 14c1-7 6-10 10-10 6 0 9 4 9 10-3-2-6-3-9-3-4 0-7 1-10 3Z" fill="#1A2534"/><path d="M8 39c1-9 6-14 12-14s11 5 12 14" fill="#1B314D"/><path d="M16 20c1 2 2 3 4 3s3-1 4-3" fill="none" stroke="#9E6E55" strokeWidth="1.4" strokeLinecap="round"/></svg></span><span className="user-copy"><strong>Ерлан М.</strong><small>Администратор</small></span><Icon name="chevronDown" size={15}/></button>
      </div>
    </header>
  );
}
