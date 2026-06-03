import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { CompareProvider } from './context/CompareContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import CollegeListing from './pages/CollegeListing';
import CollegeDetail from './pages/CollegeDetail';
import CompareColleges from './pages/CompareColleges';
import Login from './pages/Login';
import Signup from './pages/Signup';
import SavedColleges from './pages/SavedColleges';

import './App.css';

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CompareProvider>
          <Router>
            <div className="page-container">
              <Navbar />
              <main className="main-content">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/colleges" element={<CollegeListing />} />
                  <Route path="/colleges/:id" element={<CollegeDetail />} />
                  <Route path="/compare" element={<CompareColleges />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/saved" element={<SavedColleges />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </Router>
        </CompareProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
