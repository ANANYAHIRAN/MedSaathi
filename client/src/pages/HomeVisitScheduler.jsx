import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { Calendar as CalendarIcon, Clock, Users, CheckCircle, XCircle, Phone, FileText, Plus, Filter, Download, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import jsPDF from 'jspdf';

const HomeVisitScheduler = () => {
  const { t } = useLanguage();
  const [visits, setVisits] = useState(() =>
    JSON.parse(localStorage.getItem('medsaathi_visits') || '[]')
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [filter, setFilter] = useState('all'); // all, today, week, month
  const [showCompleted, setShowCompleted] = useState(false);
  
  const [newVisit, setNewVisit] = useState({
    patientName: '',
    patientPhone: '',
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    purpose: 'routine',
    priority: 'normal',
    notes: '',
    setReminder: true
  });

  const visitPurposes = {
    routine: 'Routine checkup',
    pregnancy: 'Pregnancy follow-up',
    postnatal: 'Post-delivery care',
    immunization: 'Immunization',
    tb_malaria: 'TB/Malaria follow-up',
    emergency: 'Emergency follow-up',
    screening: 'NCD screening',
    custom: 'Custom'
  };

  useEffect(() => {
    // Schedule notifications for upcoming visits
    const scheduleNotifications = () => {
      visits.forEach(visit => {
        if (visit.status === 'scheduled' && visit.setReminder) {
          const visitDateTime = new Date(`${visit.date}T${visit.time}`);
          const now = new Date();
          const reminderTime = new Date(visitDateTime.getTime() - 30 * 60 * 1000); // 30 mins before
          
          if (reminderTime > now) {
            const timeout = reminderTime.getTime() - now.getTime();
            setTimeout(() => {
              if (Notification.permission === 'granted') {
                new Notification('MedSaathi - Visit Reminder', {
                  body: `Visit to ${visit.patientName} at ${visit.time}\n${visitPurposes[visit.purpose]}`,
                  icon: '/logo.png',
                  badge: '/logo.png',
                  vibrate: [200, 100, 200]
                });
              }
            }, timeout);
          }
        }
      });
    };

    scheduleNotifications();
  }, [visits]);

  const addVisit = () => {
    if (!newVisit.patientName || !newVisit.date || !newVisit.time) return;

    const visit = {
      id: Date.now(),
      ...newVisit,
      status: 'scheduled',
      completedAt: null,
      visitNotes: '',
      createdAt: new Date().toISOString()
    };

    const updatedVisits = [...visits, visit];
    setVisits(updatedVisits);
    localStorage.setItem('medsaathi_visits', JSON.stringify(updatedVisits));

    setNewVisit({
      patientName: '',
      patientPhone: '',
      date: new Date().toISOString().split('T')[0],
      time: '10:00',
      purpose: 'routine',
      priority: 'normal',
      notes: '',
      setReminder: true
    });
    setShowAddForm(false);
  };

  const completeVisit = (visitId, outcome, notes) => {
    const updatedVisits = visits.map(visit => {
      if (visit.id === visitId) {
        return {
          ...visit,
          status: 'completed',
          completedAt: new Date().toISOString(),
          visitNotes: notes,
          outcome
        };
      }
      return visit;
    });

    setVisits(updatedVisits);
    localStorage.setItem('medsaathi_visits', JSON.stringify(updatedVisits));
  };

  const cancelVisit = (visitId) => {
    const updatedVisits = visits.map(visit => {
      if (visit.id === visitId) {
        return { ...visit, status: 'cancelled' };
      }
      return visit;
    });

    setVisits(updatedVisits);
    localStorage.setItem('medsaathi_visits', JSON.stringify(updatedVisits));
  };

  const getFilteredVisits = () => {
    let filtered = [...visits];
    
    // Filter by completion status
    if (!showCompleted) {
      filtered = filtered.filter(v => v.status !== 'completed');
    }

    // Filter by time period
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    switch (filter) {
      case 'today':
        filtered = filtered.filter(v => {
          const visitDate = new Date(v.date);
          visitDate.setHours(0, 0, 0, 0);
          return visitDate.getTime() === today.getTime();
        });
        break;
      case 'week':
        const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(v => {
          const visitDate = new Date(v.date);
          return visitDate >= today && visitDate <= weekFromNow;
        });
        break;
      case 'month':
        const monthFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
        filtered = filtered.filter(v => {
          const visitDate = new Date(v.date);
          return visitDate >= today && visitDate <= monthFromNow;
        });
        break;
    }

    return filtered.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateA - dateB;
    });
  };

  const getVisitsForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return visits.filter(v => v.date === dateStr);
  };

  const getVisitStats = () => {
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);
    
    const monthVisits = visits.filter(v => new Date(v.date) >= thisMonth);
    
    return {
      total: monthVisits.length,
      completed: monthVisits.filter(v => v.status === 'completed').length,
      pending: monthVisits.filter(v => v.status === 'scheduled').length,
      missed: monthVisits.filter(v => {
        const visitDateTime = new Date(`${v.date}T${v.time}`);
        return visitDateTime < new Date() && v.status === 'scheduled';
      }).length
    };
  };

  const exportMonthlyReport = () => {
    const doc = new jsPDF();
    const stats = getVisitStats();
    const monthVisits = getFilteredVisits();
    
    // Header
    doc.setFillColor(2, 128, 144);
    doc.rect(0, 0, 210, 35, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('MedSaathi', 15, 18);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text('Home Visit Report', 15, 27);
    
    // Reset color
    doc.setTextColor(0, 0, 0);
    
    // Report details
    doc.setFontSize(10);
    doc.text(`Month: ${new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}`, 15, 50);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 15, 57);
    
    // Statistics
    doc.setFont('helvetica', 'bold');
    doc.text('Summary Statistics:', 15, 70);
    doc.setFont('helvetica', 'normal');
    doc.text(`Total Visits: ${stats.total}`, 15, 77);
    doc.text(`Completed: ${stats.completed}`, 15, 84);
    doc.text(`Pending: ${stats.pending}`, 15, 91);
    doc.text(`Missed: ${stats.missed}`, 15, 98);
    
    // Visit table
    doc.setFont('helvetica', 'bold');
    doc.text('Visit Details:', 15, 115);
    
    let yPosition = 125;
    monthVisits.forEach((visit, index) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.setFont('helvetica', 'bold');
      doc.text(`${index + 1}. ${visit.patientName}`, 15, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(`Date: ${visit.date} | Time: ${visit.time}`, 15, yPosition + 5);
      doc.text(`Purpose: ${visitPurposes[visit.purpose]}`, 15, yPosition + 10);
      doc.text(`Status: ${visit.status}`, 15, yPosition + 15);
      
      if (visit.visitNotes) {
        doc.text(`Notes: ${visit.visitNotes}`, 15, yPosition + 20);
        yPosition += 25;
      } else {
        yPosition += 20;
      }
      
      yPosition += 5;
    });
    
    // Footer
    doc.setFillColor(240, 249, 251);
    doc.rect(0, 270, 210, 27, 'F');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('MedSaathi | Home Visit Management System', 15, 285);
    doc.text(`Report generated on ${new Date().toLocaleString('en-IN')}`, 15, 292);
    
    // Signature
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('ASHA Worker Signature:', 15, 250);
    doc.setDrawColor(2, 128, 144);
    doc.line(15, 255, 80, 255);
    
    doc.save(`MedSaathi_Visit_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'emergency': return 'bg-red-100 text-red-700 border-red-200';
      case 'urgent': return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const stats = getVisitStats();

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{t('visit_title')}</h1>
        <p className="text-gray-600">Schedule and manage home visits for your patients</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Users className="text-blue-500" size={24} />
            <div>
              <p className="text-sm text-gray-500">Total This Month</p>
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <CheckCircle className="text-green-500" size={24} />
            <div>
              <p className="text-sm text-gray-500">Completed</p>
              <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Clock className="text-yellow-500" size={24} />
            <div>
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <XCircle className="text-red-500" size={24} />
            <div>
              <p className="text-sm text-gray-500">Missed</p>
              <p className="text-2xl font-bold text-red-600">{stats.missed}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setShowAddForm(true)}
          className="flex-1 bg-teal-600 text-white py-3 rounded-xl flex items-center justify-center gap-2 font-medium hover:bg-teal-700 transition-colors"
        >
          <Plus size={20} />
          {t('visit_add')}
        </button>
        <button
          onClick={exportMonthlyReport}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-medium hover:bg-blue-700 transition-colors"
        >
          <Download size={20} />
          Export Report
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={16} />
            <span className="font-medium text-gray-700">Filter:</span>
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="all">All Visits</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showCompleted}
              onChange={(e) => setShowCompleted(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm text-gray-700">Show completed</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar View */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <CalendarIcon size={20} />
              Visit Calendar
            </h3>
            <Calendar
              onChange={setSelectedDate}
              value={selectedDate}
              tileContent={({ date, view }) => {
                if (view === 'month') {
                  const dayVisits = getVisitsForDate(date);
                  if (dayVisits.length > 0) {
                    return (
                      <div className="flex justify-center">
                        <div className={`w-2 h-2 rounded-full ${
                          dayVisits.some(v => v.priority === 'emergency') ? 'bg-red-500' :
                          dayVisits.some(v => v.priority === 'urgent') ? 'bg-orange-500' :
                          'bg-teal-500'
                        }`} />
                      </div>
                    );
                  }
                }
              }}
              className="w-full"
            />
          </div>
        </div>

        {/* Visits List */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {getFilteredVisits().length === 0 ? (
              <div className="text-center py-12 bg-white border border-gray-200 rounded-xl">
                <div className="text-gray-400 text-6xl mb-4">📅</div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">{t('visit_empty')}</h3>
                <p className="text-gray-500">Schedule your first visit to get started</p>
              </div>
            ) : (
              getFilteredVisits().map(visit => (
                <div key={visit.id} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">{visit.patientName}</h3>
                      <p className="text-gray-600">{visit.patientPhone}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(visit.priority)}`}>
                        {visit.priority.toUpperCase()}
                      </span>
                      {visit.status === 'completed' && (
                        <CheckCircle className="text-green-500" size={20} />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-500">Date & Time</p>
                      <p className="font-medium text-gray-800">{visit.date} at {visit.time}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Purpose</p>
                      <p className="font-medium text-gray-800">{visitPurposes[visit.purpose]}</p>
                    </div>
                  </div>

                  {visit.notes && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-500">Notes</p>
                      <p className="text-gray-700">{visit.notes}</p>
                    </div>
                  )}

                  {visit.status === 'completed' && visit.visitNotes && (
                    <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-3">
                      <p className="text-sm text-green-800 font-medium">Visit Notes:</p>
                      <p className="text-green-700">{visit.visitNotes}</p>
                      <p className="text-sm text-green-600 mt-1">Outcome: {visit.outcome}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {visit.status === 'scheduled' && (
                      <>
                        <button
                          onClick={() => window.open(`tel:${visit.patientPhone}`)}
                          className="flex items-center gap-1 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                        >
                          <Phone size={16} />
                          Call
                        </button>
                        <button
                          onClick={() => {
                            const notes = prompt('Enter visit notes:');
                            const outcome = prompt('Enter outcome (improving/stable/worsening/referred):');
                            if (notes !== null && outcome !== null) {
                              completeVisit(visit.id, outcome, notes);
                            }
                          }}
                          className="px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
                        >
                          {t('visit_complete')}
                        </button>
                        <button
                          onClick={() => cancelVisit(visit.id)}
                          className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {visit.status === 'completed' && (
                      <button
                        onClick={() => window.open(`tel:${visit.patientPhone}`)}
                        className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                      >
                        <Phone size={16} />
                        Follow-up
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Visit Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6">{t('visit_add')}</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('visit_patient')}</label>
                <input
                  type="text"
                  value={newVisit.patientName}
                  onChange={(e) => setNewVisit({...newVisit, patientName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Enter patient name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Patient Phone</label>
                <input
                  type="tel"
                  value={newVisit.patientPhone}
                  onChange={(e) => setNewVisit({...newVisit, patientPhone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="Enter phone number"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('visit_date')}</label>
                  <input
                    type="date"
                    value={newVisit.date}
                    onChange={(e) => setNewVisit({...newVisit, date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('visit_time')}</label>
                  <input
                    type="time"
                    value={newVisit.time}
                    onChange={(e) => setNewVisit({...newVisit, time: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('visit_purpose')}</label>
                <select
                  value={newVisit.purpose}
                  onChange={(e) => setNewVisit({...newVisit, purpose: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {Object.entries(visitPurposes).map(([key, value]) => (
                    <option key={key} value={key}>{value}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  value={newVisit.priority}
                  onChange={(e) => setNewVisit({...newVisit, priority: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgent</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('visit_notes')}</label>
                <textarea
                  value={newVisit.notes}
                  onChange={(e) => setNewVisit({...newVisit, notes: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  rows={3}
                  placeholder="Visit notes or special instructions"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={newVisit.setReminder}
                  onChange={(e) => setNewVisit({...newVisit, setReminder: e.target.checked})}
                  className="rounded"
                />
                <label className="text-sm text-gray-700">{t('visit_reminder')}</label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={addVisit}
                className="flex-1 bg-teal-600 text-white py-2 rounded-lg hover:bg-teal-700 transition-colors"
              >
                {t('save')}
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                {t('cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeVisitScheduler;
