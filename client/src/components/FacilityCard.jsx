import React from 'react';
import { MapPin, Phone, Clock, Navigation, Activity } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const FacilityCard = ({ facility, userLocation }) => {
  const { t } = useLanguage();
  
  // Get distance color based on proximity
  const getDistanceColor = (distance) => {
    const dist = parseFloat(distance);
    if (dist < 1) return 'text-green-600';
    if (dist <= 3) return 'text-teal-600';
    if (dist <= 5) return 'text-orange-600';
    return 'text-gray-600';
  };
  
  // Get facility icon based on type
  const getFacilityIcon = (type) => {
    switch(type) {
      case 'Hospital': return '🏥';
      case 'PHC': return '🏥';
      case 'Pharmacy': return '💊';
      case 'ASHA Worker': return '👩‍⚕️';
      default: return '🏥';
    }
  };
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{getFacilityIcon(facility.type)}</span>
          <div>
            <h3 className="font-bold text-gray-800 text-base">{facility.name}</h3>
            <span className="bg-primary/10 text-primary text-xs font-semibold px-2 py-1 rounded-full">
              {facility.type}
            </span>
          </div>
        </div>
        {facility.rating && (
          <div className="text-xs text-gray-500">
            ⭐ {facility.rating}
          </div>
        )}
      </div>
      
      <div className="space-y-2 text-sm text-gray-600 mb-3">
        <div className="flex items-start gap-2">
          <MapPin size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
          <span>{facility.address}</span>
        </div>
        {facility.phone && (
          <div className="flex items-center gap-2">
            <Phone size={14} className="text-gray-400" />
            <span>{facility.phone}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Clock size={14} className={facility.open ? "text-green-500" : "text-red-500"} />
          <span className={`font-medium ${facility.open ? "text-green-600" : "text-red-600"}`}>
            {facility.open ? "Open" : "Closed"} · {facility.timing}
          </span>
        </div>
        {facility.distance && (
          <div className="flex items-center gap-2">
            <Activity size={14} className="text-blue-500" />
            <span className={`font-medium ${getDistanceColor(facility.distance)}`}>
              {facility.distance} km away
            </span>
          </div>
        )}
      </div>

      <a 
        href={userLocation 
          ? `https://www.google.com/maps/dir/${userLocation[0]},${userLocation[1]}/${facility.lat},${facility.lng}`
          : `https://www.google.com/maps/search/${facility.lat},${facility.lng}`
        } 
        target="_blank" 
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-800 py-2 rounded-lg font-medium transition-colors border border-gray-200"
      >
        <Navigation size={14} /> {t('findcare_directions')}
      </a>
    </div>
  );
};

export default FacilityCard;
