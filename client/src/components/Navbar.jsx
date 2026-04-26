import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Menu, X, Wifi, WifiOff, Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { language, changeLanguage, t } = useLanguage();
  
  // Get user role from localStorage
  const user = JSON.parse(localStorage.getItem('medsaathi_user') || '{}');
  const userRole = user.role || 'patient';

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const navLinks = [
    { to: '/symptoms', label: t('nav_symptoms') },
    { to: '/find-care', label: t('nav_findcare') },
    { to: '/history', label: t('nav_history') },
    { to: '/medicines', label: t('nav_medicines') },
    { to: '/vitals', label: t('nav_vitals') },
    { to: '/first-aid', label: t('nav_firstaid') },
    { to: '/schemes', label: t('nav_schemes') },
    { to: '/pregnancy', label: t('nav_pregnancy') },
    { to: '/visits', label: t('nav_visits'), role: ['asha', 'admin'] },
    { to: '/ivr', label: t('nav_ivr') },
  ];

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <Activity className="h-8 w-8 text-primary" />
              <span className="font-bold text-xl text-primary tracking-tight">MedSaathi</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.filter(link => !link.role || link.role.includes(userRole)).map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-gray-600 hover:text-primary transition-colors text-sm font-medium"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center gap-3 ml-4">
              {/* Language Switcher */}
              <div className="relative">
                <button
                  onClick={() => setShowLangMenu(!showLangMenu)}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <Globe size={16} />
                  <span className="text-sm font-medium">
                    {language === 'en' ? 'EN' : 
                     language === 'hi' ? 'हि' : 
                     language === 'ta' ? 'த' : 
                     language === 'te' ? 'తె' : 'বা'}
                  </span>
                </button>
                {showLangMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div
                      onClick={() => { changeLanguage('en'); setShowLangMenu(false); }}
                      className="px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                    >
                      🇮🇳 English
                    </div>
                    <div
                      onClick={() => { changeLanguage('hi'); setShowLangMenu(false); }}
                      className="px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                    >
                      🇮🇳 हिंदी
                    </div>
                    <div
                      onClick={() => { changeLanguage('ta'); setShowLangMenu(false); }}
                      className="px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                    >
                      🇮🇳 தமிழ்
                    </div>
                    <div
                      onClick={() => { changeLanguage('te'); setShowLangMenu(false); }}
                      className="px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                    >
                      🇮🇳 తెలుగు
                    </div>
                    <div
                      onClick={() => { changeLanguage('bn'); setShowLangMenu(false); }}
                      className="px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                    >
                      🇮🇳 বাংলা
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                {isOnline ? (
                  <Wifi className="h-4 w-4 text-green-500" />
                ) : (
                  <WifiOff className="h-4 w-4 text-red-500" />
                )}
                <span className={`text-xs ${isOnline ? 'text-green-600' : 'text-red-600'}`}>
                  {isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
              <Link to="/login" className="bg-primary/10 text-primary px-4 py-2 rounded-full font-medium hover:bg-primary hover:text-white transition-all">
                {t('nav_login')}
              </Link>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-3">
            <div className="flex items-center gap-2">
              {isOnline ? (
                <Wifi className="h-4 w-4 text-green-500" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-500" />
              )}
            </div>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md text-gray-600 hover:text-primary hover:bg-gray-100 transition-colors"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navLinks.filter(link => !link.role || link.role.includes(userRole)).map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-primary hover:bg-gray-50"
                >
                  {link.label}
                </Link>
              ))}
              <div className="border-t border-gray-200 mt-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-md bg-primary/10 text-primary font-medium hover:bg-primary hover:text-white transition-all"
                >
                  {t('nav_login')}
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
