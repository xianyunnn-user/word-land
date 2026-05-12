import { useNavigate, useLocation } from 'react-router';
import { Home, Map, PawPrint } from 'lucide-react';
import { useState, useEffect } from 'react';

const navItems = [
  { id: 'home', label: '首页', icon: Home, path: '/' },
  { id: 'map', label: '学习地图', icon: Map, path: '/learn/fruit' },
  { id: 'pet', label: '宠物庄园', icon: PawPrint, path: '/estate' },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentTab, setCurrentTab] = useState('home');

  // Sync active tab with current route
  useEffect(() => {
    const path = location.pathname;
    if (path === '/') setCurrentTab('home');
    else if (path.startsWith('/learn')) setCurrentTab('map');
    else if (path === '/estate') setCurrentTab('pet');
  }, [location.pathname]);

  const handleTabClick = (tabId: string, path: string) => {
    setCurrentTab(tabId);
    navigate(path);
  };

  return (
    <div className="fixed bottom-4 left-0 right-0 z-50 flex justify-center page-enter stagger-5">
      <nav
        className="flex items-center gap-1 px-2 py-1.5 rounded-3xl"
        style={{
          background: 'rgba(15, 65, 115, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(78, 205, 196, 0.1)',
          boxShadow: '0 4px 24px rgba(0, 0, 0, 0.3)',
          maxWidth: '320px',
          width: '90%',
        }}
      >
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`
                nav-item flex-1 flex flex-col items-center justify-center gap-0.5 py-2 px-3 rounded-2xl
                transition-all duration-300 cursor-pointer
                ${isActive ? 'active' : ''}
              `}
              style={{
                background: isActive ? 'rgba(255, 204, 0, 0.1)' : 'transparent',
              }}
              onClick={() => handleTabClick(item.id, item.path)}
            >
              <Icon
                size={22}
                className="transition-all duration-300"
                style={{
                  color: isActive ? '#FFCC00' : '#A3B8CC',
                  filter: isActive ? 'drop-shadow(0 0 8px rgba(255, 204, 0, 0.4))' : 'none',
                  transform: isActive ? 'scale(1.1)' : 'scale(1)',
                }}
              />
              <span
                className="text-[11px] font-medium transition-all duration-300"
                style={{
                  color: isActive ? '#FFCC00' : '#A3B8CC',
                  fontWeight: isActive ? 700 : 500,
                  textShadow: isActive ? '0 0 8px rgba(255, 204, 0, 0.3)' : 'none',
                }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
