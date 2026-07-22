import React from 'react';

interface LayoutProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ activeTab, setActiveTab, children }) => {
  const tabs = [
    { id: 'home', label: 'דף הבית' },
    { id: 'filters', label: 'פילטרים' },
    { id: 'charts', label: 'גרפים ודו"חות' },
    { id: 'about', label: 'אודות' }
  ];

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <h1>מערכת ניהול הוצאות אישיות</h1>
          <p className="subtitle"> פרויקט ראשון 
          <br /> HTML | CSS3 | SVG | react | Typescript | Vite | LocalStorage | JSON  </p>
        </div>
        <nav className="app-nav">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="app-main">
        <div className="fade-in-content">
          {children}
        </div>
      </main>

      <footer className="app-footer">
        <p>© כל הזכויות שמורות ליהודה חכמוב </p>
        <p className="student-sig">  פותח ביולי 2026 במסגרת פרויקט להגשה בקורס פיתוח   Full Stack - ג׳ון ברייס </p>
      </footer>
    </div>
  );
};
