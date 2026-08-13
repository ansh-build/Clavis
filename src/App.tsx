import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LandingPage from './pages/LandingPage';
import CourseHub from './pages/CourseHub';
import UserDashboard from './pages/UserDashboard';
import AdminPanel from './pages/AdminPanel';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import { useStore } from './store/useStore';

type Page = 'landing' | 'hub' | 'dashboard' | 'admin';

export default function App() {
  const [page, setPage] = useState<Page>('landing');
  const [authOpen, setAuthOpen] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [pendingPage, setPendingPage] = useState<Page | null>(null);
  const { currentUser, initializeData } = useStore();

  useEffect(() => {
    initializeData();
  }, [initializeData]);

  const handleEnterVault = () => {
    setTransitioning(true);
    setTimeout(() => {
      setPage('hub');
      setTransitioning(false);
    }, 2000);
  };

  const navigateTo = (target: Page) => {
    if (target === 'dashboard' && !currentUser) {
      setPendingPage('dashboard');
      setAuthOpen(true);
      return;
    }
    if (target === 'admin' && !currentUser?.isAdmin) {
      setPendingPage('admin');
      setAuthOpen(true);
      return;
    }
    setPage(target);
    window.scrollTo(0, 0);
  };

  const handleAuthSuccess = (isAdmin: boolean) => {
    setAuthOpen(false);

    if (isAdmin || pendingPage === 'admin') {
      setPage('admin');
    } else if (pendingPage === 'dashboard') {
      setPage('dashboard');
    } else if (page === 'landing') {
      setPage('hub');
    }

    setPendingPage(null);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <AnimatePresence>
        {transitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center"
          >
            <div className="absolute inset-0 bg-black" />
            <motion.div
              initial={{ scale: 0, rotate: 0 }}
              animate={{ scale: [0, 1, 2, 50], rotate: [0, 180, 360] }}
              transition={{ duration: 2, ease: 'easeInOut' }}
              className="relative w-32 h-32 rounded-full border-2 border-gold/50"
              style={{
                boxShadow: '0 0 60px rgba(212, 175, 55, 0.4), 0 0 120px rgba(0, 229, 255, 0.2), inset 0 0 60px rgba(212, 175, 55, 0.1)',
              }}
            >
              <div className="absolute inset-2 rounded-full border border-cyan/30" />
              <div className="absolute inset-4 rounded-full border border-gold/20" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {page !== 'landing' && (
        <Navbar
          onAuthClick={() => setAuthOpen(true)}
          onDashboardClick={() => navigateTo('dashboard')}
          onAdminClick={() => navigateTo('admin')}
        />
      )}

      <AuthModal
        isOpen={authOpen}
        onClose={() => {
          setAuthOpen(false);
          setPendingPage(null);
        }}
        onAuthSuccess={handleAuthSuccess}
      />

      <AnimatePresence mode="wait">
        {page === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <LandingPage onEnterVault={handleEnterVault} />
          </motion.div>
        )}

        {page === 'hub' && (
          <motion.div
            key="hub"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <CourseHub />
          </motion.div>
        )}

        {page === 'dashboard' && currentUser && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
          >
            <UserDashboard onBack={() => setPage('hub')} />
          </motion.div>
        )}

        {page === 'admin' && currentUser?.isAdmin && (
          <motion.div
            key="admin"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.4 }}
          >
            <AdminPanel onBack={() => setPage('hub')} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
