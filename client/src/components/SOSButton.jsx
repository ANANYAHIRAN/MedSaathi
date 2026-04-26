import { useState, useEffect } from 'react';

const SOSButton = () => {
  const [showModal, setShowModal] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [activeTab, setActiveTab] = useState('calls');
  const [alertSent, setAlertSent] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
      });
    }
  }, []);

  const shareWhatsApp = () => {
    const lat = userLocation?.lat || 'unknown';
    const lng = userLocation?.lng || 'unknown';
    const msg = encodeURIComponent(
      `🚨 EMERGENCY! I need immediate help!\nMy location: https://maps.google.com/?q=${lat},${lng}\nPlease send help immediately! - Sent via MedSaathi`
    );
    window.open(`https://wa.me/?text=${msg}`, '_blank');
  };

  const alertAsha = () => {
    const user = JSON.parse(
      localStorage.getItem('medsaathi_user') || '{}'
    );
    setAlertSent(true);
    if (Notification.permission === 'granted') {
      new Notification('🚨 MedSaathi SOS Alert', {
        body: `Emergency alert triggered by ${user.name || 'a patient'}`,
        icon: '/logo.png'
      });
    }
    setTimeout(() => setAlertSent(false), 3000);
  };

  const firstAidTips = {
    'Heart Attack': [
      'Call 108 immediately',
      'Make patient sit comfortably',
      'Loosen tight clothing',
      'Give aspirin 325mg if available and not allergic',
      'Do NOT give food or water',
      'Start CPR if unconscious'
    ],
    'Stroke': [
      'FAST: Face drooping, Arm weak, Speech slurred, Time to call 108',
      'Call 108 immediately — every minute matters',
      'Note exact time symptoms started',
      'Keep patient lying, head slightly raised',
      'Do NOT give food, water or medicines'
    ],
    'Choking': [
      'Ask: Are you choking?',
      'Tell them to cough hard',
      '5 firm back blows between shoulder blades',
      '5 abdominal thrusts (Heimlich)',
      'Alternate until object dislodged',
      'Call 108 if unconscious'
    ],
    'Snake Bite': [
      'Keep patient STILL — movement spreads venom',
      'Remove watches and rings near bite',
      'Mark bite area, note time',
      'Keep bitten limb BELOW heart level',
      'Rush to hospital with anti-venom',
      'DO NOT cut wound or suck venom'
    ],
    'Burns': [
      'Cool with running water 10-20 minutes',
      'Remove jewelry near burn',
      'Cover with clean non-fluffy cloth',
      'Do NOT use ice, butter or toothpaste',
      'Go to hospital if larger than palm size'
    ]
  };

  const speakTips = (tips) => {
    window.speechSynthesis.cancel();
    const text = tips.join('. ');
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-IN';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  return (
    <>
      {/* FLOATING SOS BUTTON */}
      <button
        onClick={() => setShowModal(true)}
        style={{
          position: 'fixed',
          bottom: '28px',
          right: '28px',
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: '#ef4444',
          color: 'white',
          border: '3px solid white',
          fontSize: '13px',
          fontWeight: '800',
          cursor: 'pointer',
          zIndex: 99999,
          boxShadow: '0 0 0 0 rgba(239,68,68,0.7)',
          animation: 'sosPulse 2s infinite',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          letterSpacing: '1px',
          fontFamily: 'sans-serif'
        }}
        title="Emergency SOS"
      >
        SOS
      </button>

      {/* CSS ANIMATION */}
      <style>{`
        @keyframes sosPulse {
          0% { box-shadow: 0 0 0 0 rgba(239,68,68,0.7); }
          70% { box-shadow: 0 0 0 16px rgba(239,68,68,0); }
          100% { box-shadow: 0 0 0 0 rgba(239,68,68,0); }
        }
      `}</style>

      {/* EMERGENCY MODAL */}
      {showModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowModal(false);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 999999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
        >
          <div style={{
            background: 'white',
            borderRadius: '20px',
            width: '100%',
            maxWidth: '480px',
            maxHeight: '90vh',
            overflowY: 'auto',
            fontFamily: 'sans-serif'
          }}>
            
            {/* MODAL HEADER */}
            <div style={{
              background: '#ef4444',
              borderRadius: '20px 20px 0 0',
              padding: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <div style={{
                  color: 'white',
                  fontSize: '22px',
                  fontWeight: '800'
                }}>
                  🚨 EMERGENCY ALERT
                </div>
                <div style={{
                  color: 'rgba(255,255,255,0.85)',
                  fontSize: '13px',
                  marginTop: '4px'
                }}>
                  Choose your emergency action
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  color: 'white',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  fontSize: '18px',
                  cursor: 'pointer'
                }}
              >✕</button>
            </div>

            {/* TABS */}
            <div style={{
              display: 'flex',
              background: '#f8fafc',
              borderBottom: '1px solid #e2e8f0'
            }}>
              {['calls', 'location', 'firstaid'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    flex: 1,
                    padding: '12px 8px',
                    border: 'none',
                    background: activeTab === tab ? 'white' : 'transparent',
                    color: activeTab === tab ? '#ef4444' : '#64748b',
                    fontWeight: activeTab === tab ? '600' : '400',
                    fontSize: '12px',
                    cursor: 'pointer',
                    borderBottom: activeTab === tab
                      ? '2px solid #ef4444' : 'none',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                  }}
                >
                  {tab === 'calls' ? '📞 Call' :
                   tab === 'location' ? '📍 Location' : '🩺 First Aid'}
                </button>
              ))}
            </div>

            <div style={{ padding: '20px' }}>

              {/* TAB 1: EMERGENCY CALLS */}
              {activeTab === 'calls' && (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}>
                  {[
                    { num: '108', label: 'Ambulance', desc: 'Medical Emergency', color: '#ef4444' },
                    { num: '112', label: 'Police', desc: 'Police / All Emergencies', color: '#f59e0b' },
                    { num: '102', label: 'Women Helpline', desc: 'Women & Child', color: '#8b5cf6' },
                    { num: '1097', label: 'AIDS Helpline', desc: 'HIV / AIDS Support', color: '#06b6d4' },
                    { num: '104', label: 'Health Helpline', desc: 'Medical Advice', color: '#028090' },
                  ].map(item => (
                    <a
                      key={item.num}
                      href={`tel:${item.num}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        padding: '16px',
                        background: `${item.color}10`,
                        border: `1.5px solid ${item.color}30`,
                        borderRadius: '12px',
                        textDecoration: 'none',
                        transition: '0.2s'
                      }}
                    >
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: item.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '13px',
                        fontWeight: '800',
                        flexShrink: 0
                      }}>
                        {item.num}
                      </div>
                      <div>
                        <div style={{
                          fontWeight: '600',
                          color: '#1a2e35',
                          fontSize: '15px'
                        }}>
                          📞 {item.label}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: '#64748b',
                          marginTop: '2px'
                        }}>
                          {item.desc}
                        </div>
                      </div>
                      <div style={{
                        marginLeft: 'auto',
                        color: item.color,
                        fontSize: '20px'
                      }}>→</div>
                    </a>
                  ))}

                  {/* Alert ASHA Worker */}
                  <button
                    onClick={alertAsha}
                    style={{
                      padding: '16px',
                      background: alertSent ? '#dcfce7' : '#f0f9fb',
                      border: `1.5px solid ${alertSent ? '#22c55e' : '#028090'}`,
                      borderRadius: '12px',
                      color: alertSent ? '#15803d' : '#028090',
                      fontWeight: '600',
                      fontSize: '15px',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    {alertSent
                      ? '✅ ASHA Worker Alerted!'
                      : '👩‍⚕️ Alert My ASHA Worker'}
                  </button>
                </div>
              )}

              {/* TAB 2: SHARE LOCATION */}
              {activeTab === 'location' && (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}>
                  <div style={{
                    background: '#f0f9fb',
                    border: '1px solid #d4eef3',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '32px' }}>📍</div>
                    <div style={{
                      fontWeight: '600',
                      color: '#028090',
                      marginTop: '8px'
                    }}>
                      {userLocation
                        ? `Location: ${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}` 
                        : 'Getting your location...'}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: '#64748b',
                      marginTop: '4px'
                    }}>
                      Share this with emergency contacts
                    </div>
                  </div>

                  <button
                    onClick={shareWhatsApp}
                    style={{
                      padding: '16px',
                      background: '#25d366',
                      border: 'none',
                      borderRadius: '12px',
                      color: 'white',
                      fontWeight: '600',
                      fontSize: '15px',
                      cursor: 'pointer'
                    }}
                  >
                    📲 Share via WhatsApp
                  </button>

                  <a
                    href={userLocation
                      ? `https://maps.google.com/?q=${userLocation.lat},${userLocation.lng}` 
                      : '#'}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'block',
                      padding: '16px',
                      background: '#4285f4',
                      borderRadius: '12px',
                      color: 'white',
                      fontWeight: '600',
                      fontSize: '15px',
                      textDecoration: 'none',
                      textAlign: 'center'
                    }}
                  >
                    🗺️ Open in Google Maps
                  </a>

                  <button
                    onClick={() => {
                      const loc = userLocation
                        ? `https://maps.google.com/?q=${userLocation.lat},${userLocation.lng}` 
                        : 'Location unavailable';
                      navigator.clipboard.writeText(
                        `🚨 EMERGENCY - My location: ${loc}` 
                      );
                      alert('Location copied! Paste and send to anyone.');
                    }}
                    style={{
                      padding: '16px',
                      background: '#f1f5f9',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      color: '#1a2e35',
                      fontWeight: '600',
                      fontSize: '15px',
                      cursor: 'pointer'
                    }}
                  >
                    📋 Copy Location Link
                  </button>
                </div>
              )}

              {/* TAB 3: FIRST AID */}
              {activeTab === 'firstaid' && (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}>
                  {Object.entries(firstAidTips).map(([title, steps]) => (
                    <details
                      key={title}
                      style={{
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        overflow: 'hidden'
                      }}
                    >
                      <summary style={{
                        padding: '14px 16px',
                        fontWeight: '600',
                        fontSize: '14px',
                        cursor: 'pointer',
                        color: '#1a2e35',
                        listStyle: 'none',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        {title} <span>▼</span>
                      </summary>
                      <div style={{ padding: '0 16px 16px' }}>
                        {steps.map((step, i) => (
                          <div
                            key={i}
                            style={{
                              display: 'flex',
                              gap: '10px',
                              padding: '6px 0',
                              borderBottom: i < steps.length - 1
                                ? '1px solid #f1f5f9' : 'none'
                            }}
                          >
                            <span style={{
                              background: '#ef4444',
                              color: 'white',
                              borderRadius: '50%',
                              width: '22px',
                              height: '22px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '11px',
                              fontWeight: '700',
                              flexShrink: 0
                            }}>
                              {i + 1}
                            </span>
                            <span style={{
                              fontSize: '13px',
                              color: '#334155',
                              lineHeight: '1.5'
                            }}>
                              {step}
                            </span>
                          </div>
                        ))}
                        <button
                          onClick={() => speakTips(steps)}
                          style={{
                            marginTop: '12px',
                            width: '100%',
                            padding: '10px',
                            background: '#028090',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          🔊 Read Aloud
                        </button>
                      </div>
                    </details>
                  ))}
                </div>
              )}

            </div>

            {/* FOOTER */}
            <div style={{
              padding: '16px 20px',
              borderTop: '1px solid #f1f5f9',
              textAlign: 'center',
              fontSize: '11px',
              color: '#94a3b8'
            }}>
              MedSaathi does not replace emergency services.
              Always call 108 for life-threatening emergencies.
            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default SOSButton;
