import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import FacilityCard from '../components/FacilityCard';
import { Filter, MapPin, Crosshair } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

// Fix for default marker icon in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Map controller component to handle map center changes
const MapController = ({ center, userLocation }) => {
  const map = useMap();
  
  useEffect(() => {
    if (userLocation) {
      map.setView(userLocation, 12); // Zoom in when location is found
    } else {
      map.setView(center, 5); // Default zoom for India view
    }
  }, [userLocation, center, map]);
  
  return null;
};

// Custom marker icons for different facility types
const getMarkerIcon = (type) => {
  const colors = {
    Hospital: '#ef4444',
    PHC: '#22c55e',
    'ASHA Worker': '#3b82f6',
    Pharmacy: '#f59e0b'
  };
  const color = colors[type] || '#028090';
  
  return L.divIcon({
    html: `<div style="
      width: 28px; 
      height: 28px;
      background: ${color};
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2px solid white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
    "></div>`,
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 28]
  });
};

const HospitalFinder = () => {
  const { t } = useLanguage();
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  
  // Default to center of India as requested
  const defaultCenter = [20.59, 78.96];
  const center = userLocation || defaultCenter;

  // Generate realistic facilities around user's GPS coordinates
  const generateNearbyFacilities = (userLat, userLng) => {
    const facilities = [
      {
        _id: '1',
        name: "Govt. Primary Health Centre",
        type: "PHC",
        lat: userLat + 0.008,   // ~0.9 km north
        lng: userLng + 0.005,
        address: "Near Bus Stand, Local Area",
        phone: "0413-2200123",
        rating: 4.2,
        open: true,
        timing: "8AM - 2PM",
        services: ["OPD", "Maternal care", "Immunization"]
      },
      {
        _id: '2',
        name: "District Government Hospital",
        lat: userLat - 0.012,   // ~1.3 km south
        lng: userLng + 0.010,
        type: "Hospital",
        address: "Main Road, District Centre",
        phone: "0413-2334400",
        rating: 4.5,
        open: true,
        timing: "24/7 Emergency",
        services: ["Emergency", "Surgery", "ICU", "Blood Bank"]
      },
      {
        _id: '3',
        name: "ASHA Health Worker - Sector 4",
        lat: userLat + 0.003,   // ~0.3 km - very close
        lng: userLng - 0.004,
        type: "ASHA Worker",
        address: "Local Colony, Near Temple",
        phone: "9876543210",
        rating: 4.8,
        open: true,
        timing: "Available 8AM-6PM",
        services: ["Home visits", "Maternal care", "Vaccination"]
      },
      {
        _id: '4',
        name: "Jan Aushadhi Kendra",
        lat: userLat + 0.005,   // ~0.5 km
        lng: userLng + 0.002,
        type: "Pharmacy",
        address: "Market Street",
        phone: "9444123456",
        rating: 4.3,
        open: true,
        timing: "9AM - 9PM",
        services: ["Generic medicines", "BP check", "Sugar test"]
      },
      {
        _id: '5',
        name: "Sub Health Centre",
        lat: userLat - 0.020,   // ~2.2 km south
        lng: userLng - 0.015,
        type: "PHC",
        address: "Village Road",
        phone: "0413-2201456",
        rating: 4.0,
        open: false,
        timing: "9AM - 1PM (Closed now)",
        services: ["Basic OPD", "Maternal care"]
      },
      {
        _id: '6',
        name: "Private Nursing Home",
        lat: userLat + 0.015,   // ~1.6 km
        lng: userLng + 0.008,
        type: "Hospital",
        address: "Town Centre",
        phone: "9443567890",
        rating: 4.4,
        open: true,
        timing: "24/7",
        services: ["General medicine", "Emergency", "Lab tests"]
      },
      {
        _id: '7',
        name: "Community Health Centre",
        lat: userLat - 0.025,   // ~2.8 km
        lng: userLng + 0.020,
        type: "Hospital",
        address: "Block Headquarters",
        phone: "0413-2209876",
        rating: 4.6,
        open: true,
        timing: "24/7 Emergency",
        services: ["Surgery", "Maternity", "Pediatrics", "Blood bank"]
      },
      {
        _id: '8',
        name: "ASHA Worker - Block 2",
        lat: userLat - 0.006,
        lng: userLng + 0.009,
        type: "ASHA Worker",
        address: "Near School, Block 2",
        phone: "8765432109",
        rating: 4.7,
        open: true,
        timing: "Available 7AM-7PM",
        services: ["Home visits", "TB screening", "Child health"]
      }
    ];
    
    return facilities;
  };

  // Calculate distance between two points in km using Haversine formula
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * 
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return (R * c).toFixed(1); // returns "1.2" km
  };

  // Update facilities with distance when user location is available
  useEffect(() => {
    if (userLocation && facilities.length > 0) {
      const updatedFacilities = facilities.map(facility => ({
        ...facility,
        distance: calculateDistance(userLocation[0], userLocation[1], facility.lat, facility.lng)
      })).sort((a, b) => a.distance - b.distance);
      setFacilities(updatedFacilities);
    }
  }, [userLocation]); 

  useEffect(() => {
    const loadFacilities = () => {
      if (navigator.geolocation) {
        setLocationError(''); // Clear previous errors
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            console.log('GPS Location found:', lat, lng);
            setUserLocation([lat, lng]);
            
            // Generate facilities AROUND user's real location
            const nearby = generateNearbyFacilities(lat, lng);
            
            // Calculate real distances and sort by nearest first
            const withDistance = nearby.map(f => ({
              ...f,
              distance: calculateDistance(lat, lng, f.lat, f.lng)
            })).sort((a, b) => 
              parseFloat(a.distance) - parseFloat(b.distance)
            );
            
            console.log('Generated facilities with distances:', withDistance);
            setFacilities(withDistance);
            setLoading(false);
          },
          (error) => {
            console.error('Error getting location:', error);
            
            // Fallback to Pondicherry center (realistic default)
            const defaultLat = 11.9416;  // Pondicherry
            const defaultLng = 79.8083;
            setUserLocation([defaultLat, defaultLng]);
            
            let errorMessage = 'Using default location (Pondicherry). ';
            switch(error.code) {
              case error.PERMISSION_DENIED:
                errorMessage += 'Location access denied. Please enable location permissions.';
                break;
              case error.POSITION_UNAVAILABLE:
                errorMessage += 'Location information unavailable.';
                break;
              case error.TIMEOUT:
                errorMessage += 'Location request timed out.';
                break;
              default:
                errorMessage += 'Unable to get your location.';
            }
            setLocationError(errorMessage);
            
            // Generate facilities around default location
            const nearby = generateNearbyFacilities(defaultLat, defaultLng);
            const withDistance = nearby.map(f => ({
              ...f,
              distance: calculateDistance(defaultLat, defaultLng, f.lat, f.lng)
            })).sort((a, b) => 
              parseFloat(a.distance) - parseFloat(b.distance)
            );
            
            setFacilities(withDistance);
            setLoading(false);
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
          }
        );
      } else {
        setLocationError('Geolocation is not supported by your browser.');
        // Fallback to Pondicherry
        const defaultLat = 11.9416;
        const defaultLng = 79.8083;
        setUserLocation([defaultLat, defaultLng]);
        
        const nearby = generateNearbyFacilities(defaultLat, defaultLng);
        const withDistance = nearby.map(f => ({
          ...f,
          distance: calculateDistance(defaultLat, defaultLng, f.lat, f.lng)
        })).sort((a, b) => 
          parseFloat(a.distance) - parseFloat(b.distance)
        );
        
        setFacilities(withDistance);
        setLoading(false);
      }
    };

    loadFacilities();
  }, []);

  const filteredFacilities = filter 
    ? facilities.filter(f => f.type === filter)
    : facilities;

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-64px)]">
      {/* Sidebar List */}
      <div className="w-full md:w-1/3 lg:w-1/4 bg-white border-r border-gray-200 flex flex-col h-1/2 md:h-full z-10">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">{t('findcare_title')}</h2>
          
          {/* Location Status */}
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-gray-500" />
                <span className="text-sm text-gray-600">
                  {userLocation ? 'Location detected' : t('findcare_locating')}
                </span>
                {userLocation && (
                  <span className="text-xs text-green-600 font-medium">
                    ✓
                  </span>
                )}
              </div>
              <button
                onClick={() => {
                  setLocationError(''); // Clear previous errors
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                      (position) => {
                        const lat = position.coords.latitude;
                        const lng = position.coords.longitude;
                        console.log('Location refreshed:', lat, lng);
                        setUserLocation([lat, lng]);
                        
                        // Regenerate facilities around new location
                        const nearby = generateNearbyFacilities(lat, lng);
                        const withDistance = nearby.map(f => ({
                          ...f,
                          distance: calculateDistance(lat, lng, f.lat, f.lng)
                        })).sort((a, b) => 
                          parseFloat(a.distance) - parseFloat(b.distance)
                        );
                        
                        setFacilities(withDistance);
                      },
                      (error) => {
                        console.error('Error refreshing location:', error);
                        let errorMessage = 'Unable to refresh location.';
                        switch(error.code) {
                          case error.PERMISSION_DENIED:
                            errorMessage = 'Location access denied. Please enable location permissions.';
                            break;
                          case error.POSITION_UNAVAILABLE:
                            errorMessage = 'Location information unavailable.';
                            break;
                          case error.TIMEOUT:
                            errorMessage = 'Location request timed out.';
                            break;
                        }
                        setLocationError(errorMessage);
                      },
                      {
                        enableHighAccuracy: true,
                        timeout: 10000,
                        maximumAge: 0
                      }
                    );
                  } else {
                    setLocationError('Geolocation is not supported by your browser.');
                  }
                }}
                className="p-1 hover:bg-gray-200 rounded transition-colors"
                title="Refresh location"
              >
                <Crosshair size={14} className="text-gray-600" />
              </button>
            </div>
            {locationError && (
              <p className="text-xs text-red-600 mt-1">{locationError}</p>
            )}
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
            <Filter size={16} className="text-gray-400 flex-shrink-0" />
            <button 
              onClick={() => setFilter('')} 
              className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filter === '' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {t('findcare_filter_all')}
            </button>
            {['PHC', 'Hospital', 'Pharmacy', 'ASHA Worker'].map(type => (
              <button 
                key={type}
                onClick={() => setFilter(type)} 
                className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filter === type ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {type === 'PHC' ? t('findcare_filter_phc') : 
                 type === 'Hospital' ? t('findcare_filter_hospital') : 
                 type === 'Pharmacy' ? t('findcare_filter_pharmacy') : 
                 t('findcare_filter_asha')}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-50">
          {loading ? (
            <div className="flex justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : filteredFacilities.length > 0 ? (
            filteredFacilities.map(facility => (
              <FacilityCard key={facility._id} facility={facility} userLocation={userLocation} />
            ))
          ) : (
            <p className="text-center text-gray-500 py-8">{t('findcare_no_facilities')}</p>
          )}
        </div>
      </div>

      {/* Map View */}
      <div className="w-full md:w-2/3 lg:w-3/4 h-1/2 md:h-full z-0 relative">
        <MapContainer center={center} zoom={5} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapController center={defaultCenter} userLocation={userLocation} />
          {filteredFacilities.map(facility => (
            <Marker 
              key={facility._id} 
              position={[facility.lat, facility.lng]}
              icon={getMarkerIcon(facility.type)}
            >
              <Popup>
                <div className="font-bold">{facility.name}</div>
                <div className="text-sm text-gray-600">{facility.type}</div>
                <div className="text-sm text-gray-600">{facility.address}</div>
                {facility.phone && (
                  <div className="text-sm text-gray-600">📞 {facility.phone}</div>
                )}
                {facility.distance && (
                  <div className="text-sm text-blue-600 font-medium">{facility.distance} km away</div>
                )}
                <div className="text-sm text-gray-600">
                  {facility.open ? '🟢 Open' : '🔴 Closed'} · {facility.timing}
                </div>
                <a 
                  href={userLocation 
                    ? `https://www.google.com/maps/dir/${userLocation[0]},${userLocation[1]}/${facility.lat},${facility.lng}`
                    : `https://www.google.com/maps/search/${facility.lat},${facility.lng}`
                  } 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-800 underline"
                >
                  Get Directions →
                </a>
              </Popup>
            </Marker>
          ))}
          {userLocation && (
            <Marker position={userLocation}>
              <Popup>
                <div className="font-bold text-green-600">Your Location</div>
                <div className="text-sm text-gray-600">You are here</div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
    </div>
  );
};

export default HospitalFinder;
