import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect, useLayoutEffect } from 'react';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TriagePage from './pages/triage/TriagePage';
import HistoryPage from './pages/HistoryPage';

// Sync check for localStorage
const getInitialAuth = () => {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('pm_auth') === 'true';
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(getInitialAuth);
  const [, setForceRender] = useState(0);

  useLayoutEffect(() => {
    // Sync check after mount
    const stored = localStorage.getItem('pm_auth');
    if (stored === 'true' && !isAuthenticated) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = () => {
    localStorage.setItem('pm_auth', 'true');
    setIsAuthenticated(true);
    setForceRender(n => n + 1); // Force re-render
  };

  const handleLogout = () => {
    localStorage.removeItem('pm_auth');
    setIsAuthenticated(false);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route 
          path="/dashboard" 
          element={isAuthenticated ? <DashboardPage onLogout={handleLogout} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/triage/new" 
          element={isAuthenticated ? <TriagePage onLogout={handleLogout} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/triage/results/:id" 
          element={isAuthenticated ? <TriagePage onLogout={handleLogout} resultsMode /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/history" 
          element={isAuthenticated ? <HistoryPage onLogout={handleLogout} /> : <Navigate to="/login" />} 
        />
        <Route path="*" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
