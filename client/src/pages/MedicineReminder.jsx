import React, { useState, useEffect } from 'react';
import { Plus, Clock, Check, X, Calendar, AlertCircle, TrendingUp, Camera, Palette } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const MedicineReminder = () => {
  const { t } = useLanguage();
  const [medicines, setMedicines] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMedicine, setNewMedicine] = useState({
    name: '',
    dosage: '',
    frequency: 'Once daily',
    times: ['09:00'],
    startDate: new Date().toISOString().split('T')[0],
    duration: '7 days',
    notes: '',
    color: '#028090',
    photo: ''
  });
  const [history, setHistory] = useState([]);
  const [showColorPicker, setShowColorPicker] = useState(false);

  useEffect(() => {
    const savedMedicines = JSON.parse(localStorage.getItem('medsaathi_medicines') || '[]');
    const savedHistory = JSON.parse(localStorage.getItem('medsaathi_medicine_history') || '[]');
    setMedicines(savedMedicines);
    setHistory(savedHistory);
    requestNotificationPermission();
    checkReminders();
    const interval = setInterval(checkReminders, 30000);
    return () => clearInterval(interval);
  }, []);

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  const checkReminders = () => {
    const medicines = JSON.parse(localStorage.getItem('medsaathi_medicines') || '[]');
    const now = new Date();
    const today = now.toDateString();
    
    medicines.forEach(med => {
      med.times.forEach(time => {
        const [h, m] = time.split(':');
        const reminderTime = new Date();
        reminderTime.setHours(h, m, 0);
        const diff = Math.abs(reminderTime - now);
        
        // Notify if within 1 minute of dose time
        if (diff < 60000 && !med.takenDates?.includes(today + time)) {
          if (Notification.permission === 'granted') {
            new Notification(`💊 ${t('med_title')} - MedSaathi`, {
              body: `${med.name} - ${med.dosage}\n${med.notes || ''}`,
              icon: '/logo.png',
              badge: '/logo.png',
              vibrate: [200, 100, 200]
            });
          }
        }
      });
    });
  };

  const takeMedicinePhoto = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'camera';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setNewMedicine({ ...newMedicine, photo: reader.result });
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const colorOptions = [
    '#028090', '#DC2626', '#059669', '#7C3AED', 
    '#EA580C', '#0891B2', '#BE185D', '#4F46E5'
  ];

  const frequencyOptions = {
    'Once daily': ['09:00'],
    'Twice daily': ['09:00', '21:00'],
    '3x daily': ['08:00', '14:00', '20:00'],
    'Every 8 hours': ['08:00', '16:00', '00:00'],
    'Custom': ['09:00']
  };

  const durationOptions = {
    '3 days': 3,
    '5 days': 5,
    '7 days': 7,
    '14 days': 14,
    '1 month': 30,
    'Ongoing': 999
  };

  const handleAddMedicine = () => {
    if (!newMedicine.name || !newMedicine.dosage) return;

    const medicine = {
      id: Date.now(),
      ...newMedicine,
      createdAt: Date.now(),
      takenDates: [],  // array of dates when taken
      skippedDates: [] // array of dates when skipped
    };

    const updatedMedicines = [...medicines, medicine];
    setMedicines(updatedMedicines);
    localStorage.setItem('medsaathi_medicines', JSON.stringify(updatedMedicines));

    setNewMedicine({
      name: '',
      dosage: '',
      frequency: 'Once daily',
      times: ['09:00'],
      startDate: new Date().toISOString().split('T')[0],
      duration: '7 days',
      notes: '',
      color: '#028090',
      photo: ''
    });
    setShowAddForm(false);
  };

  const markAsTaken = (medicineId, time) => {
    const today = new Date().toDateString();
    const updatedMedicines = medicines.map(med => {
      if (med.id === medicineId) {
        return {
          ...med,
          takenDates: [...(med.takenDates || []), today + time]
        };
      }
      return med;
    });
    setMedicines(updatedMedicines);
    localStorage.setItem('medsaathi_medicines', JSON.stringify(updatedMedicines));

    // Add to history
    const historyRecord = {
      id: Date.now(),
      medicineId,
      medicineName: medicines.find(m => m.id === medicineId)?.name,
      time,
      date: new Date().toISOString(),
      action: 'taken'
    };
    const updatedHistory = [...history, historyRecord];
    setHistory(updatedHistory);
    localStorage.setItem('medsaathi_medicine_history', JSON.stringify(updatedHistory));
  };

  const skipDose = (medicineId, time) => {
    const today = new Date().toDateString();
    const updatedMedicines = medicines.map(med => {
      if (med.id === medicineId) {
        return {
          ...med,
          skippedDates: [...(med.skippedDates || []), today + time]
        };
      }
      return med;
    });
    setMedicines(updatedMedicines);
    localStorage.setItem('medsaathi_medicines', JSON.stringify(updatedMedicines));
  };

  const deleteMedicine = (medicineId) => {
    const updatedMedicines = medicines.filter(med => med.id !== medicineId);
    setMedicines(updatedMedicines);
    localStorage.setItem('medsaathi_medicines', JSON.stringify(updatedMedicines));
  };

  const getWeeklyAdherence = () => {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weekHistory = history.filter(record => new Date(record.date) > weekAgo);
    const taken = weekHistory.filter(record => record.action === 'taken').length;
    const total = weekHistory.length;
    return total > 0 ? Math.round((taken / total) * 100) : 0;
  };

  const getNextDoseTime = (times) => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    for (const time of times) {
      const [h, m] = time.split(':');
      const doseTime = parseInt(h) * 60 + parseInt(m);
      if (doseTime > currentTime) {
        return time;
      }
    }
    return times[0]; // Return first time for tomorrow
  };

  const getDaysRemaining = (startDate, duration) => {
    const start = new Date(startDate);
    const now = new Date();
    const daysPassed = Math.floor((now - start) / (24 * 60 * 60 * 1000));
    return Math.max(0, duration - daysPassed);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{t('med_title')}</h1>
        <p className="text-gray-600">Never miss your medications with smart reminders</p>
      </div>

      {/* Weekly Adherence */}
      <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <TrendingUp className="text-teal-600" size={24} />
            <div>
              <h3 className="font-semibold text-teal-800">{t('med_adherence')}</h3>
              <p className="text-teal-700">
                You took {history.filter(h => {
                  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                  return new Date(h.date) > weekAgo && h.action === 'taken';
                }).length}/7 doses this week ✅
              </p>
            </div>
          </div>
          <div className="text-2xl font-bold text-teal-600">
            {getWeeklyAdherence()}%
          </div>
        </div>
      </div>

      {/* Add Medicine Button */}
      <button
        onClick={() => setShowAddForm(true)}
        className="w-full bg-teal-600 text-white py-3 rounded-xl flex items-center justify-center gap-2 font-medium hover:bg-teal-700 transition-colors mb-6"
      >
        <Plus size={20} />
        {t('med_add')}
      </button>

      {/* Add Medicine Form */}
      {showAddForm && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Add Medicine</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('med_name')}</label>
              <input
                type="text"
                value={newMedicine.name}
                onChange={(e) => setNewMedicine({...newMedicine, name: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="e.g., Paracetamol"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('med_dosage')}</label>
              <input
                type="text"
                value={newMedicine.dosage}
                onChange={(e) => setNewMedicine({...newMedicine, dosage: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="e.g., 500mg, 1 tablet"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('med_frequency')}</label>
              <select
                value={newMedicine.frequency}
                onChange={(e) => {
                  const freq = e.target.value;
                  setNewMedicine({
                    ...newMedicine,
                    frequency: freq,
                    times: frequencyOptions[freq]
                  });
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {Object.keys(frequencyOptions).map(freq => (
                  <option key={freq} value={freq}>{freq}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('med_time')}</label>
              <div className="flex gap-2">
                {newMedicine.times.map((time, index) => (
                  <input
                    key={index}
                    type="time"
                    value={time}
                    onChange={(e) => {
                      const newTimes = [...newMedicine.times];
                      newTimes[index] = e.target.value;
                      setNewMedicine({...newMedicine, times: newTimes});
                    }}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('med_duration')}</label>
              <select
                value={newMedicine.duration}
                onChange={(e) => setNewMedicine({...newMedicine, duration: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                {Object.keys(durationOptions).map(duration => (
                  <option key={duration} value={duration}>{duration}</option>
                ))}
              </select>
            </div>

            {/* Color Picker */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Medicine Color (for identification)</label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div 
                    className="w-6 h-6 rounded-full border-2 border-gray-300" 
                    style={{ backgroundColor: newMedicine.color }}
                  />
                  <Palette size={16} />
                  Choose Color
                </button>
                {showColorPicker && (
                  <div className="flex gap-2">
                    {colorOptions.map(color => (
                      <button
                        key={color}
                        onClick={() => {
                          setNewMedicine({ ...newMedicine, color });
                          setShowColorPicker(false);
                        }}
                        className="w-8 h-8 rounded-full border-2 border-gray-300 hover:scale-110 transition-transform"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Medicine Photo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Medicine Photo (optional)</label>
              <div className="flex items-center gap-3">
                <button
                  onClick={takeMedicinePhoto}
                  className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <Camera size={16} />
                  Take Photo
                </button>
                {newMedicine.photo && (
                  <img 
                    src={newMedicine.photo} 
                    alt="Medicine" 
                    className="w-12 h-12 object-cover rounded-lg"
                  />
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t('med_notes')}</label>
              <textarea
                value={newMedicine.notes}
                onChange={(e) => setNewMedicine({...newMedicine, notes: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                rows={2}
                placeholder="e.g., Take after food"
              />
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={handleAddMedicine}
              className="flex-1 bg-teal-600 text-white py-2 rounded-lg hover:bg-teal-700 transition-colors"
            >
              {t('med_save')}
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
            >
              {t('cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Active Medicines */}
      <div className="space-y-4">
        {medicines.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">💊</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">{t('med_empty')}</h3>
            <p className="text-gray-500">Add your first medicine to get started</p>
          </div>
        ) : (
          medicines.map((medicine) => {
            const daysRemaining = getDaysRemaining(medicine.startDate, durationOptions[medicine.duration]);
            const nextDose = getNextDoseTime(medicine.times);
            
            return (
              <div key={medicine.id} className="bg-white border-l-4 rounded-xl p-6 shadow-sm" style={{ borderLeftColor: medicine.color }}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-start gap-3">
                    {medicine.photo && (
                      <img 
                        src={medicine.photo} 
                        alt={medicine.name} 
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    )}
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">{medicine.name}</h3>
                      <p className="text-gray-600">{medicine.dosage} • {medicine.frequency}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteMedicine(medicine.id)}
                    className="text-red-500 hover:text-red-700 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock size={16} />
                    <span>Next dose: {nextDose}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar size={16} />
                    <span>{daysRemaining} days left</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{Math.max(0, 100 - (daysRemaining / durationOptions[medicine.duration]) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-teal-600 h-2 rounded-full transition-all"
                      style={{ width: `${Math.max(0, 100 - (daysRemaining / durationOptions[medicine.duration]) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  {medicine.times.map((time, index) => {
                    const today = new Date().toDateString();
                    const isTaken = medicine.takenDates?.includes(today + time);
                    const isSkipped = medicine.skippedDates?.includes(today + time);
                    
                    return (
                      <div key={index} className="flex-1">
                        <div className="text-sm text-gray-600 mb-1">{time}</div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => markAsTaken(medicine.id, time)}
                            disabled={isTaken || isSkipped}
                            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                              isTaken 
                                ? 'bg-green-100 text-green-700 cursor-not-allowed'
                                : 'bg-green-500 text-white hover:bg-green-600'
                            }`}
                          >
                            {isTaken ? <Check size={16} /> : t('med_taken')}
                          </button>
                          <button
                            onClick={() => skipDose(medicine.id, time)}
                            disabled={isTaken || isSkipped}
                            className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                              isSkipped
                                ? 'bg-red-100 text-red-700 cursor-not-allowed'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                          >
                            {isSkipped ? <AlertCircle size={16} /> : t('med_skip')}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {medicine.notes && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Notes:</span> {medicine.notes}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default MedicineReminder;
