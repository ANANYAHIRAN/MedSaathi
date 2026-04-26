import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/Navbar';
import OfflineBanner from './components/OfflineBanner';
import SOSButton from './components/SOSButton';
import LandingPage from './pages/LandingPage';
import SymptomChecker from './pages/SymptomChecker';
import HospitalFinder from './pages/HospitalFinder';
import AshaDashboard from './pages/AshaDashboard';
import Login from './pages/Login';
import HealthHistory from './pages/HealthHistory';
import MedicineReminder from './pages/MedicineReminder';
import VitalsTracker from './pages/VitalsTracker';
import FirstAid from './pages/FirstAid';
import SchemesFinder from './pages/SchemesFinder';
import PregnancyCare from './pages/PregnancyCare';
import HomeVisitScheduler from './pages/HomeVisitScheduler';
import IvrDemo from './pages/IvrDemo';

function App() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setInstallPrompt(e);
      setShowInstallBanner(true);
    });
  }, []);

  const handleInstallClick = () => {
    if (installPrompt) {
      installPrompt.prompt();
      installPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the install prompt');
        } else {
          console.log('User dismissed the install prompt');
        }
      });
    }
    setShowInstallBanner(false);
  };

  return (
    <LanguageProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          {showInstallBanner && (
            <div className="bg-teal-600 text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity size={20} />
                <span>Install MedSaathi app for better experience!</span>
              </div>
              <button
                onClick={handleInstallClick}
                className="bg-white text-teal-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
              >
                Install
              </button>
            </div>
          )}
          <OfflineBanner />
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/symptoms" element={<SymptomChecker />} />
              <Route path="/find-care" element={<HospitalFinder />} />
              <Route path="/asha/dashboard" element={<AshaDashboard />} />
              <Route path="/login" element={<Login />} />
              <Route path="/history" element={<HealthHistory />} />
              <Route path="/medicines" element={<MedicineReminder />} />
              <Route path="/vitals" element={<VitalsTracker />} />
              <Route path="/first-aid" element={<FirstAid />} />
              <Route path="/schemes" element={<SchemesFinder />} />
              <Route path="/pregnancy" element={<PregnancyCare />} />
              <Route path="/visits" element={<HomeVisitScheduler />} />
              <Route path="/ivr" element={<IvrDemo />} />
            </Routes>
          </main>
        </div>
      </Router>
      <SOSButton />
    </LanguageProvider>
  );
}

export default App;
