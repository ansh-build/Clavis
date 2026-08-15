import React, { useState, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import LoadingScreen from './components/LoadingScreen';
import HomePage from './pages/HomePage';

const SearchOverlay = React.lazy(() => import('./components/SearchOverlay'));
const CourseDetail = React.lazy(() => import('./components/CourseDetail'));
const AdminPanel = React.lazy(() => import('./components/AdminPanel'));

function App() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}

      {!isLoading && (
        <>
          <Navbar />
          
          <Suspense fallback={null}>
            <SearchOverlay />
            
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
