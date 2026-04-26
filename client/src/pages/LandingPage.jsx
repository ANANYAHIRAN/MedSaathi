import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, MapPin, Mic, WifiOff, Pill, Baby, Calendar, Users } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const LandingPage = () => {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary to-teal-800 text-white py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col items-center text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight leading-tight">
            {t('hero_title')}
          </h1>
          <p className="text-xl md:text-2xl mb-10 max-w-2xl text-teal-50">
            {t('hero_subtitle')}
          </p>
          <Link to="/symptoms" className="bg-white text-primary font-bold text-lg px-8 py-4 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300">
            {t('hero_cta')}
          </Link>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="bg-white py-8 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-gray-100">
            <div className="p-4">
              <div className="text-4xl font-bold text-primary mb-2">{t('stat1_num')}</div>
              <div className="text-gray-600 font-medium">{t('stat1_label')}</div>
            </div>
            <div className="p-4">
              <div className="text-4xl font-bold text-primary mb-2">{t('stat2_num')}</div>
              <div className="text-gray-600 font-medium">{t('stat2_label')}</div>
            </div>
            <div className="p-4">
              <div className="text-4xl font-bold text-primary mb-2">{t('stat3_num')}</div>
              <div className="text-gray-600 font-medium">{t('stat3_label')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50 flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-16">How MedSaathi Helps You</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={<Activity className="w-8 h-8 text-mild" />}
              title={t('feature2_title')}
              description={t('feature2_desc')}
            />
            <FeatureCard 
              icon={<MapPin className="w-8 h-8 text-moderate" />}
              title={t('feature3_title')}
              description={t('feature3_desc')}
            />
            <FeatureCard 
              icon={<Mic className="w-8 h-8 text-primary" />}
              title={t('feature1_title')}
              description={t('feature1_desc')}
            />
            <FeatureCard 
              icon={<WifiOff className="w-8 h-8 text-gray-500" />}
              title={t('feature4_title')}
              description={t('feature4_desc')}
            />
          </div>
        </div>
      </section>

      {/* Quick Access Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-4">{t('quick_access_title')}</h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            {t('quick_access_subtitle')}
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <QuickAccessCard
              icon={<Pill className="w-8 h-8 text-blue-500" />}
              title={t('quick_access_medicine')}
              description={t('quick_access_medicine_desc')}
              to="/medicines"
              color="blue"
            />
            <QuickAccessCard
              icon={<Baby className="w-8 h-8 text-pink-500" />}
              title={t('quick_access_pregnancy')}
              description={t('quick_access_pregnancy_desc')}
              to="/pregnancy"
              color="pink"
            />
            <QuickAccessCard
              icon={<Calendar className="w-8 h-8 text-green-500" />}
              title={t('quick_access_visits')}
              description={t('quick_access_visits_desc')}
              to="/visits"
              color="green"
              role="asha"
            />
            <QuickAccessCard
              icon={<Users className="w-8 h-8 text-purple-500" />}
              title={t('quick_access_dashboard')}
              description={t('quick_access_dashboard_desc')}
              to="/asha/dashboard"
              color="purple"
              role="asha"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex flex-col items-start">
    <div className="bg-gray-50 p-4 rounded-xl mb-4">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-600 leading-relaxed">{description}</p>
  </div>
);

const QuickAccessCard = ({ icon, title, description, to, color, role }) => {
  const user = JSON.parse(localStorage.getItem('medsaathi_user') || '{}');
  const userRole = user.role || 'patient';
  const { t } = useLanguage();
  
  // Don't render if role-specific and user doesn't have required role
  if (role && role !== userRole) {
    return null;
  }
  
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
    pink: 'bg-pink-50 border-pink-200 hover:bg-pink-100',
    green: 'bg-green-50 border-green-200 hover:bg-green-100',
    purple: 'bg-purple-50 border-purple-200 hover:bg-purple-100'
  };
  
  return (
    <Link 
      to={to}
      className={`block p-6 rounded-2xl border-2 transition-all duration-300 hover:scale-105 hover:shadow-lg ${colorClasses[color] || 'bg-gray-50 border-gray-200 hover:bg-gray-100'}`}
    >
      <div className="mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
      <div className="mt-4 text-sm font-medium text-gray-700">
        {t('quick_access_action')}
      </div>
    </Link>
  );
};

export default LandingPage;
