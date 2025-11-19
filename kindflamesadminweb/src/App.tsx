import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories';
import Materials from './pages/Materials';
import Designs from './pages/Designs';
import Calculator from './pages/Calculator';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Suppliers from './pages/Suppliers';
import Orders from './pages/Orders';
import NewOrder from './pages/NewOrder';
import Invoice from './pages/Invoice';
import Influencers from './pages/marketing/Influencers';
import ContentCreation from './pages/marketing/ContentCreation';
import LocalEvents from './pages/marketing/LocalEvents';
import EventPlanners from './pages/marketing/EventPlanners';
import MarketingCalendar from './pages/marketing/MarketingCalendar';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [defaultRoute, setDefaultRoute] = useState<string>('/');
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    // Load default route setting from Firestore
    const loadDefaultRoute = async () => {
      try {
        const { getSetting } = await import('./firebase/firestore');
        const setting = await getSetting('defaultRoute');
        if (setting && setting.value) {
          setDefaultRoute(setting.value);
        }
      } catch (error) {
        console.error('Error loading default route setting:', error);
      } finally {
        setIsLoadingSettings(false);
      }
    };

    if (user) {
      loadDefaultRoute();
    } else {
      setIsLoadingSettings(false);
    }
  }, [user]);

  if (loading) {
    return (
      <div
        className="flex items-center justify-center min-h-screen"
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}
      >
        <div className="text-center text-white">
          <div className="text-5xl mb-4">🔥</div>
          <div>Loading Kind Flames...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const renderPage = () => {
    // If on root path, render the configured default route
    if (currentPath === '/' && defaultRoute !== '/') {
      switch (defaultRoute) {
        case '/marketing/calendar':
          return <MarketingCalendar />;
        case '/dashboard':
        default:
          return <Dashboard />;
      }
    }

    switch (currentPath) {
      case '/':
        return <Dashboard />;
      case '/categories':
        return <Categories />;
      case '/materials':
        return <Materials />;
      case '/designs':
        return <Designs />;
      case '/calculator':
        return <Calculator />;
      case '/suppliers':
        return <Suppliers />;
      case '/orders':
        return <Orders />;
      case '/orders/new':
        return <NewOrder />;
      case '/orders/invoice':
        return <Invoice />;
      case '/marketing/calendar':
        return <MarketingCalendar />;
      case '/marketing/influencers':
        return <Influencers />;
      case '/marketing/content':
        return <ContentCreation />;
      case '/marketing/events':
        return <LocalEvents />;
      case '/marketing/planners':
        return <EventPlanners />;
      case '/reports':
        return <Reports />;
      case '/settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout>
      {renderPage()}
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
