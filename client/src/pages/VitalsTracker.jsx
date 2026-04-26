import React, { useState, useEffect } from 'react';
import { Heart, Activity, Thermometer, Weight, Calendar, Plus, TrendingUp, AlertCircle } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const VitalsTracker = () => {
  const [vitals, setVitals] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newVital, setNewVital] = useState({
    bloodPressure: { systolic: '', diastolic: '' },
    bloodSugar: { value: '', type: 'fasting' },
    temperature: { value: '', unit: 'F' },
    weight: '',
    heartRate: '',
    dateTime: new Date().toISOString().slice(0, 16)
  });

  useEffect(() => {
    const savedVitals = JSON.parse(localStorage.getItem('medsaathi_vitals') || '[]');
    setVitals(savedVitals.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime)));
  }, []);

  const addVital = () => {
    const vital = {
      id: Date.now(),
      ...newVital,
      dateTime: newVital.dateTime
    };

    const updatedVitals = [...vitals, vital];
    setVitals(updatedVitals);
    localStorage.setItem('medsaathi_vitals', JSON.stringify(updatedVitals));

    setNewVital({
      bloodPressure: { systolic: '', diastolic: '' },
      bloodSugar: { value: '', type: 'fasting' },
      temperature: { value: '', unit: 'F' },
      weight: '',
      heartRate: '',
      dateTime: new Date().toISOString().slice(0, 16)
    });
    setShowAddForm(false);
  };

  const getLatestReadings = () => {
    const bpReadings = vitals.filter(v => v.bloodPressure.systolic && v.bloodPressure.diastolic).slice(0, 7);
    const sugarReadings = vitals.filter(v => v.bloodSugar.value).slice(0, 7);
    const tempReadings = vitals.filter(v => v.temperature.value).slice(0, 7);
    const weightReadings = vitals.filter(v => v.weight).slice(0, 7);
    const heartRateReadings = vitals.filter(v => v.heartRate).slice(0, 7);

    return { bpReadings, sugarReadings, tempReadings, weightReadings, heartRateReadings };
  };

  const { bpReadings, sugarReadings, tempReadings, weightReadings, heartRateReadings } = getLatestReadings();

  const getBPColor = (systolic, diastolic) => {
    if (systolic > 140 || diastolic > 90) return 'text-red-600';
    if (systolic >= 120 || diastolic >= 80) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getSugarColor = (value, type) => {
    const val = parseFloat(value);
    if (type === 'fasting') {
      if (val > 126) return 'text-red-600';
      if (val >= 100) return 'text-yellow-600';
    } else {
      if (val > 180) return 'text-red-600';
      if (val >= 140) return 'text-yellow-600';
    }
    return 'text-green-600';
  };

  const getTempColor = (value, unit) => {
    const val = parseFloat(value);
    if (unit === 'F') {
      if (val > 100.4) return 'text-red-600';
    } else {
      if (val > 38) return 'text-red-600';
    }
    return 'text-green-600';
  };

  const getChartData = (readings, key, label) => {
    const labels = readings.slice(0, 7).reverse().map(r => 
      new Date(r.dateTime).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
    );
    
    let data;
    if (key === 'bloodPressure') {
      data = {
        labels,
        datasets: [
          {
            label: 'Systolic',
            data: readings.slice(0, 7).reverse().map(r => r.bloodPressure.systolic),
            borderColor: 'rgb(239, 68, 68)',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            tension: 0.1,
          },
          {
            label: 'Diastolic',
            data: readings.slice(0, 7).reverse().map(r => r.bloodPressure.diastolic),
            borderColor: 'rgb(59, 130, 246)',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            tension: 0.1,
          }
        ]
      };
    } else {
      data = {
        labels,
        datasets: [
          {
            label,
            data: readings.slice(0, 7).reverse().map(r => {
              if (key === 'bloodSugar') return parseFloat(r.bloodSugar.value);
              if (key === 'temperature') return parseFloat(r.temperature.value);
              if (key === 'weight') return parseFloat(r.weight);
              if (key === 'heartRate') return parseFloat(r.heartRate);
              return 0;
            }),
            borderColor: 'rgb(34, 197, 94)',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            tension: 0.1,
          }
        ]
      };
    }
    
    return data;
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: false,
      },
    },
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Vitals Tracker</h1>
        <p className="text-gray-600">Monitor your health metrics over time</p>
      </div>

      {/* Add Vitals Button */}
      <button
        onClick={() => setShowAddForm(true)}
        className="w-full bg-teal-600 text-white py-3 rounded-xl flex items-center justify-center gap-2 font-medium hover:bg-teal-700 transition-colors mb-6"
      >
        <Plus size={20} />
        Add New Vitals
      </button>

      {/* Latest Readings Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {bpReadings[0] && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Heart className="text-red-500" size={24} />
              <div>
                <h3 className="font-semibold text-gray-800">Blood Pressure</h3>
                <p className={`text-2xl font-bold ${getBPColor(bpReadings[0].bloodPressure.systolic, bpReadings[0].bloodPressure.diastolic)}`}>
                  {bpReadings[0].bloodPressure.systolic}/{bpReadings[0].bloodPressure.diastolic}
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              Normal: &lt;120/80 mmHg
            </p>
          </div>
        )}

        {sugarReadings[0] && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Activity className="text-blue-500" size={24} />
              <div>
                <h3 className="font-semibold text-gray-800">Blood Sugar</h3>
                <p className={`text-2xl font-bold ${getSugarColor(sugarReadings[0].bloodSugar.value, sugarReadings[0].bloodSugar.type)}`}>
                  {sugarReadings[0].bloodSugar.value} mg/dL
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              {sugarReadings[0].bloodSugar.type === 'fasting' ? 'Fasting' : 'Post-meal'} • Normal: &lt;100 mg/dL
            </p>
          </div>
        )}

        {tempReadings[0] && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Thermometer className="text-orange-500" size={24} />
              <div>
                <h3 className="font-semibold text-gray-800">Temperature</h3>
                <p className={`text-2xl font-bold ${getTempColor(tempReadings[0].temperature.value, tempReadings[0].temperature.unit)}`}>
                  {tempReadings[0].temperature.value}°{tempReadings[0].temperature.unit}
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              Normal: &lt;100.4°F (38°C)
            </p>
          </div>
        )}

        {weightReadings[0] && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Weight className="text-purple-500" size={24} />
              <div>
                <h3 className="font-semibold text-gray-800">Weight</h3>
                <p className="text-2xl font-bold text-gray-800">
                  {weightReadings[0].weight} kg
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              Track weight changes over time
            </p>
          </div>
        )}

        {heartRateReadings[0] && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Heart className="text-pink-500" size={24} />
              <div>
                <h3 className="font-semibold text-gray-800">Heart Rate</h3>
                <p className="text-2xl font-bold text-gray-800">
                  {heartRateReadings[0].heartRate} bpm
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              Normal: 60-100 bpm
            </p>
          </div>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {bpReadings.length > 1 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Blood Pressure Trend</h3>
            <Line data={getChartData(bpReadings, 'bloodPressure')} options={chartOptions} />
          </div>
        )}

        {sugarReadings.length > 1 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Blood Sugar Trend</h3>
            <Line data={getChartData(sugarReadings, 'bloodSugar', 'Blood Sugar')} options={chartOptions} />
          </div>
        )}

        {tempReadings.length > 1 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Temperature Trend</h3>
            <Line data={getChartData(tempReadings, 'temperature', 'Temperature')} options={chartOptions} />
          </div>
        )}

        {weightReadings.length > 1 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Weight Trend</h3>
            <Line data={getChartData(weightReadings, 'weight', 'Weight')} options={chartOptions} />
          </div>
        )}
      </div>

      {/* Add Vitals Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Add Vitals</h3>
            
            <div className="space-y-6">
              {/* Blood Pressure */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Heart size={16} className="inline mr-1" />
                  Blood Pressure (mmHg)
                </label>
                <div className="flex gap-3">
                  <input
                    type="number"
                    placeholder="Systolic"
                    value={newVital.bloodPressure.systolic}
                    onChange={(e) => setNewVital({
                      ...newVital,
                      bloodPressure: { ...newVital.bloodPressure, systolic: e.target.value }
                    })}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <span className="self-center">/</span>
                  <input
                    type="number"
                    placeholder="Diastolic"
                    value={newVital.bloodPressure.diastolic}
                    onChange={(e) => setNewVital({
                      ...newVital,
                      bloodPressure: { ...newVital.bloodPressure, diastolic: e.target.value }
                    })}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Blood Sugar */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Activity size={16} className="inline mr-1" />
                  Blood Sugar (mg/dL)
                </label>
                <div className="flex gap-3">
                  <input
                    type="number"
                    placeholder="Value"
                    value={newVital.bloodSugar.value}
                    onChange={(e) => setNewVital({
                      ...newVital,
                      bloodSugar: { ...newVital.bloodSugar, value: e.target.value }
                    })}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <select
                    value={newVital.bloodSugar.type}
                    onChange={(e) => setNewVital({
                      ...newVital,
                      bloodSugar: { ...newVital.bloodSugar, type: e.target.value }
                    })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="fasting">Fasting</option>
                    <option value="post-meal">Post-meal</option>
                  </select>
                </div>
              </div>

              {/* Temperature */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Thermometer size={16} className="inline mr-1" />
                  Temperature
                </label>
                <div className="flex gap-3">
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Value"
                    value={newVital.temperature.value}
                    onChange={(e) => setNewVital({
                      ...newVital,
                      temperature: { ...newVital.temperature, value: e.target.value }
                    })}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <select
                    value={newVital.temperature.unit}
                    onChange={(e) => setNewVital({
                      ...newVital,
                      temperature: { ...newVital.temperature, unit: e.target.value }
                    })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="F">°F</option>
                    <option value="C">°C</option>
                  </select>
                </div>
              </div>

              {/* Weight */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Weight size={16} className="inline mr-1" />
                  Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Weight in kg"
                  value={newVital.weight}
                  onChange={(e) => setNewVital({ ...newVital, weight: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* Heart Rate */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Heart size={16} className="inline mr-1" />
                  Heart Rate (bpm)
                </label>
                <input
                  type="number"
                  placeholder="Beats per minute"
                  value={newVital.heartRate}
                  onChange={(e) => setNewVital({ ...newVital, heartRate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* Date Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar size={16} className="inline mr-1" />
                  Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={newVital.dateTime}
                  onChange={(e) => setNewVital({ ...newVital, dateTime: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={addVital}
                className="flex-1 bg-teal-600 text-white py-2 rounded-lg hover:bg-teal-700 transition-colors"
              >
                Save Vitals
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Normal Range Reference */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-semibold text-blue-800 mb-4 flex items-center gap-2">
          <AlertCircle size={20} />
          Normal Range Reference
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="font-medium">Blood Pressure:</span> &lt;120/80 mmHg
          </div>
          <div>
            <span className="font-medium">Blood Sugar (Fasting):</span> &lt;100 mg/dL
          </div>
          <div>
            <span className="font-medium">Blood Sugar (Post-meal):</span> &lt;140 mg/dL
          </div>
          <div>
            <span className="font-medium">Temperature:</span> &lt;100.4°F (38°C)
          </div>
          <div>
            <span className="font-medium">Heart Rate:</span> 60-100 bpm
          </div>
          <div>
            <span className="font-medium">Weight:</span> Track trends over time
          </div>
        </div>
      </div>
    </div>
  );
};

export default VitalsTracker;
