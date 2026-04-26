import React, { useState, useEffect } from 'react';
import { Calendar, AlertTriangle, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

const HealthHistory = () => {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('All');
  const [expandedItems, setExpandedItems] = useState({});
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('medsaathi_history') || '[]');
    setHistory(savedHistory.sort((a, b) => b.id - a.id)); // Sort newest first
  }, []);

  const filteredHistory = history.filter(record => {
    if (filter === 'All') return true;
    return record.severity === filter;
  });

  const emergencyCount = history.filter(record => {
    const recordDate = new Date(record.id);
    const sevenDaysAgo = new Date(Date.now() - (7 * 24 * 60 * 60 * 1000));
    return record.severity === 'EMERGENCY' && recordDate > sevenDaysAgo;
  }).length;

  const clearHistory = () => {
    localStorage.removeItem('medsaathi_history');
    setHistory([]);
    setShowClearConfirm(false);
  };

  const toggleExpanded = (id) => {
    setExpandedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'EMERGENCY': return 'bg-red-100 text-red-700 border-red-200';
      case 'MODERATE': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'MILD': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const truncateText = (text, maxLength = 50) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-teal-600 mb-2">My Health History</h1>
        <p className="text-gray-600">
          You have checked symptoms <span className="font-semibold">{history.length}</span> time{history.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Emergency Warning Banner */}
      {emergencyCount >= 2 && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg">
          <div className="flex items-center gap-2 text-red-800 font-bold">
            <AlertTriangle size={20} />
            You've had multiple emergencies recently
          </div>
          <p className="text-red-700 text-sm mt-1">Please see a doctor for proper evaluation.</p>
        </div>
      )}

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['All', 'Mild', 'Moderate', 'Emergency'].map((filterType) => (
          <button
            key={filterType}
            onClick={() => setFilter(filterType)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === filterType
                ? 'bg-teal-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {filterType}
          </button>
        ))}
        
        {history.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="ml-auto px-4 py-2 bg-red-100 text-red-700 rounded-full text-sm font-medium hover:bg-red-200 transition-colors"
          >
            <Trash2 size={16} className="inline mr-1" />
            Clear History
          </button>
        )}
      </div>

      {/* History Records */}
      {filteredHistory.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            {history.length === 0 ? 'No symptom checks yet' : 'No records found'}
          </h3>
          <p className="text-gray-500">
            {history.length === 0 
              ? 'Check your symptoms to get started.' 
              : 'Try changing the filter.'
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHistory.map((record) => (
            <div key={record.id} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Calendar size={16} className="text-gray-400" />
                    <span className="text-sm text-gray-600">{record.date}</span>
                    <span className="text-sm text-gray-400">{record.time}</span>
                  </div>
                  
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSeverityColor(record.severity)}`}>
                      {record.severity}
                    </span>
                    <span className="text-gray-700">
                      {truncateText(record.symptoms)}
                    </span>
                  </div>
                </div>
                
                <button
                  onClick={() => toggleExpanded(record.id)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  {expandedItems[record.id] ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
              </div>

              {/* Expanded Details */}
              {expandedItems[record.id] && (
                <div className="border-t pt-4 mt-4 space-y-3">
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-1">Symptoms:</h4>
                    <p className="text-gray-600">{record.symptoms}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-1">Recommendation:</h4>
                    <p className="text-gray-600">{record.recommendation}</p>
                  </div>
                  
                  {record.followUpAnswers && record.followUpAnswers.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-700 mb-1">Follow-up Answers:</h4>
                      <ul className="space-y-1">
                        {record.followUpAnswers.map((answer, index) => (
                          <li key={index} className="text-gray-600">
                            Q{index + 1}: {answer}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Clear History Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Clear All History?</h3>
            <p className="text-gray-600 mb-6">
              This will permanently delete all your symptom check history. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={clearHistory}
                className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition-colors"
              >
                Clear History
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthHistory;
