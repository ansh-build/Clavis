import React, { useState, useEffect, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import LoadingScreen from './components/LoadingScreen';
import HomePage from './pages/HomePage';
import Toast from './components/Toast';
import { useUiStore } from './store/uiStore';

const SearchOverlay = React.lazy(() => import('./components/SearchOverlay'));
const CourseDetail = React.lazy(() => import('./components/CourseDetail'));
const AdminPanel = React.lazy(() => import('./components/AdminPanel'));

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();
  const isSearchOpen = useUiStore((s) => s.isSearchOpen);
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Global keyboard shortcut for search (Ctrl+K / Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSearchOpen]);

  return (
    <>
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}

      {!isLoading && (
        <>
          <Navbar />
          <Toast />
          
          <Suspense fallback={null}>
            {isSearchOpen && <SearchOverlay />}
            
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/courses/:slug" element={<CourseDetail />} />
              <Route path="/admin" element={<AdminPanel />} />
            </Routes>
          </Suspense>
        </>
      )}
    </>
  );
}

export default App;
