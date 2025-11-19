import { ReactNode, useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface NavItem {
  href: string;
  icon: string;
  label: string;
}

interface NavGroup {
  title: string;
  icon: string;
  items: NavItem[];
}

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const { user, signOut } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<{ [key: string]: boolean }>({
    materials: true,
    orders: true,
    marketing: true,
  });

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const closeMobileMenu = () => {
    if (isMobile) {
      setIsMobileMenuOpen(false);
    }
  };

  const toggleGroup = (groupKey: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }));
  };

  const navGroups: NavGroup[] = [
    {
      title: 'Materials',
      icon: '🧪',
      items: [
        { href: '/categories', icon: '📁', label: 'Categories' },
        { href: '/materials', icon: '🧪', label: 'Materials' },
        { href: '/designs', icon: '🕯️', label: 'Designs' },
        { href: '/calculator', icon: '💰', label: 'Calculator' },
        { href: '/suppliers', icon: '🏭', label: 'Suppliers' },
      ],
    },
    {
      title: 'Order Management',
      icon: '📦',
      items: [
        { href: '/orders', icon: '📋', label: 'View Orders' },
        { href: '/orders/new', icon: '➕', label: 'New Order' },
        { href: '/orders/invoice', icon: '💸', label: 'Send Invoice' },
      ],
    },
    {
      title: 'Marketing',
      icon: '📢',
      items: [
        { href: '/marketing/calendar', icon: '📅', label: 'Calendar' },
        { href: '/marketing/influencers', icon: '⭐', label: 'Influencers' },
        { href: '/marketing/content', icon: '🎨', label: 'Content Creation' },
        { href: '/marketing/events', icon: '🎪', label: 'Local Events' },
        { href: '/marketing/planners', icon: '🎉', label: 'Event Planners' },
      ],
    },
  ];

  return (
    <div className="flex min-h-screen relative">
      {/* Mobile Header */}
      {isMobile && (
        <header className="fixed top-0 left-0 right-0 h-[60px] bg-gradient-to-r from-primary to-primary-dark flex items-center justify-between px-4 z-[100] shadow-md">
          <h1 className="text-white text-xl font-bold m-0">
            🔥 Kind Flames
          </h1>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="bg-white/20 border-none text-white p-2 rounded-md cursor-pointer text-2xl flex items-center justify-center w-10 h-10"
          >
            {isMobileMenuOpen ? '✕' : '☰'}
          </button>
        </header>
      )}

      {/* Overlay for mobile menu */}
      {isMobile && isMobileMenuOpen && (
        <div
          onClick={closeMobileMenu}
          className="fixed inset-0 bg-black/50 z-[98]"
        />
      )}

      {/* Sidebar */}
      <aside className={`
        ${isMobile ? 'w-[280px] fixed top-[60px] bottom-0 z-[99] transition-all duration-300' : 'w-[250px] relative'}
        ${isMobile && !isMobileMenuOpen ? '-left-[280px]' : 'left-0'}
        bg-gradient-to-b from-primary to-primary-dark text-white
        ${isMobile ? 'p-4' : 'p-4 pt-8'}
        overflow-y-auto flex flex-col
      `}>
        {!isMobile && (
          <div className="mb-8">
            <h1 className="text-2xl font-bold mb-2">
              🔥 Kind Flames
            </h1>
            <p className="text-sm opacity-90">Admin Portal</p>
          </div>
        )}

        <nav className="flex-1">
          <NavLink href="/" icon="📊" onClick={closeMobileMenu}>Dashboard</NavLink>

          {navGroups.map((group) => {
            const groupKey = group.title.toLowerCase().replace(' ', '_');
            const isExpanded = expandedGroups[groupKey];

            return (
              <div key={group.title} className="mb-2">
                <button
                  onClick={() => toggleGroup(groupKey)}
                  className="w-full flex items-center justify-between py-3 px-4 mb-1 rounded-md text-white no-underline text-[0.938rem] cursor-pointer transition-colors hover:bg-white/10 font-medium"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{group.icon}</span>
                    {group.title}
                  </div>
                  <span className="text-sm transition-transform" style={{ transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)' }}>
                    ▶
                  </span>
                </button>

                {isExpanded && (
                  <div className="ml-4">
                    {group.items.map((item) => (
                      <NavLink
                        key={item.href}
                        href={item.href}
                        icon={item.icon}
                        onClick={closeMobileMenu}
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <div className="mt-4 pt-4 border-t border-white/20">
            <NavLink href="/reports" icon="📈" onClick={closeMobileMenu}>Reports</NavLink>
            <NavLink href="/settings" icon="⚙️" onClick={closeMobileMenu}>Settings</NavLink>
          </div>
        </nav>

        <div className="pt-8 border-t border-white/20">
          <div className="text-sm mb-4">
            <div className="opacity-70">Signed in as:</div>
            <div className="font-medium mt-1 overflow-hidden text-ellipsis whitespace-nowrap">
              {user?.email}
            </div>
          </div>
          <button
            onClick={() => {
              signOut();
              closeMobileMenu();
            }}
            className="w-full py-3 bg-white/20 text-white border-none rounded-md cursor-pointer text-sm font-medium hover:bg-white/30 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`
        flex-1 bg-gray-50 overflow-auto
        ${isMobile ? 'mt-[60px]' : ''}
      `}>
        {children}
      </main>
    </div>
  );
};

interface NavLinkProps {
  href: string;
  icon: string;
  children: ReactNode;
  onClick?: () => void;
}

const NavLink = ({ href, icon, children, onClick }: NavLinkProps) => {
  const isActive = window.location.pathname === href;

  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        window.history.pushState({}, '', href);
        window.dispatchEvent(new PopStateEvent('popstate'));
        onClick?.();
      }}
      className={`
        flex items-center gap-3 py-3 px-4 mb-2 rounded-md
        text-white no-underline text-[0.938rem] cursor-pointer
        transition-colors
        ${isActive ? 'bg-white/20 font-semibold' : 'font-normal hover:bg-white/10'}
      `}
    >
      <span className="text-xl">{icon}</span>
      {children}
    </a>
  );
};

export default Layout;
