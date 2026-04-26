import React, { useState, useEffect } from 'react';
import { Calendar, AlertTriangle, Baby, Phone, ChevronLeft, ChevronRight, Info, Shield } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const PregnancyCare = () => {
  const { t } = useLanguage();
  const [lmpDate, setLmpDate] = useState(localStorage.getItem('medsaathi_lmp') || '');
  const [currentWeek, setCurrentWeek] = useState(1);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [activeTrimester, setActiveTrimester] = useState(1);
  const [vaccines, setVaccines] = useState(() => 
    JSON.parse(localStorage.getItem('medsaathi_vaccines') || '{}')
  );

  const pregnancyData = [
    // FIRST TRIMESTER
    { week: 1, trimester: 1,
      babySize: "Poppy seed",
      babyDev: "Fertilization occurs. The journey begins.",
      motherChanges: "No visible changes yet. You may not know you're pregnant.",
      tips: ["Start taking folic acid 400mcg daily", 
             "Avoid alcohol and smoking completely",
             "Schedule first prenatal appointment"],
      dangerSigns: [] },
    { week: 4, trimester: 1,
      babySize: "Lentil",
      babyDev: "Heart begins to form. Neural tube developing.",
      motherChanges: "Missed period. Breast tenderness. Fatigue begins.",
      tips: ["Confirm pregnancy with blood test",
             "Take folic acid daily",
             "Stay hydrated - 8-10 glasses water",
             "Avoid raw/undercooked food"],
      dangerSigns: ["Heavy bleeding", "Severe cramping"] },
    { week: 6, trimester: 1,
      babySize: "Sweet pea",
      babyDev: "Heart beating! Brain and spinal cord forming.",
      motherChanges: "Morning sickness begins. Frequent urination. Mood swings.",
      tips: ["Eat small frequent meals for nausea",
             "Ginger tea helps with morning sickness",
             "Rest when tired",
             "First ultrasound soon"],
      dangerSigns: ["Severe vomiting unable to keep fluids", "Heavy bleeding"] },
    { week: 8, trimester: 1,
      babySize: "Raspberry",
      babyDev: "All major organs forming. Fingers and toes visible.",
      motherChanges: "Uterus size of orange. Waistline expanding slightly.",
      tips: ["First prenatal visit - don't miss it",
             "Blood tests: hemoglobin, blood group, HIV",
             "Register at nearest PHC/hospital",
             "Discuss diet with doctor"],
      dangerSigns: ["Vaginal bleeding", "Severe abdominal pain"] },
    { week: 12, trimester: 1,
      babySize: "Lime",
      babyDev: "All organs formed. Baby can make facial expressions.",
      motherChanges: "Morning sickness eases. Energy returning. Baby bump may show.",
      tips: ["First trimester screen/NT scan",
             "Safe to announce pregnancy",
             "Continue iron and folic acid",
             "Light exercise like walking is safe"],
      dangerSigns: ["Bleeding", "Severe headache", "Vision problems"] },
    // SECOND TRIMESTER
    { week: 14, trimester: 2,
      babySize: "Lemon",
      babyDev: "Baby sucking thumb. Kidneys producing urine.",
      motherChanges: "Energy boost! Nausea reducing. Appetite increases.",
      tips: ["Increase iron-rich foods: spinach, dal, jaggery",
             "Sleep on left side for better circulation",
             "Wear comfortable loose clothes",
             "Dental checkup recommended"],
      dangerSigns: ["Bleeding", "Unusual discharge"] },
    { week: 18, trimester: 2,
      babySize: "Mango",
      babyDev: "Baby can hear your voice! Movements beginning.",
      motherChanges: "You may feel first kicks (quickening). Baby bump clearly visible.",
      tips: ["Anomaly scan (level 2 ultrasound) at 18-20 weeks",
             "Talk and sing to your baby",
             "Avoid lying flat on back",
             "Watch for swelling in feet/ankles"],
      dangerSigns: ["No fetal movement after 20 weeks", "Severe swelling"] },
    { week: 20, trimester: 2,
      babySize: "Banana",
      babyDev: "Halfway there! Baby's sex can be seen on scan.",
      motherChanges: "Belly button may pop out. Back pain common. Braxton Hicks may start.",
      tips: ["Level 2 anatomy scan this week",
             "Wear supportive footwear",
             "Calcium-rich foods: milk, curd, ragi",
             "Kegel exercises for pelvic floor"],
      dangerSigns: ["Bleeding", "Severe headache", "Chest pain"] },
    { week: 24, trimester: 2,
      babySize: "Corn",
      babyDev: "Brain developing rapidly. Lungs practicing breathing.",
      motherChanges: "Weight gain 14-16 pounds total. Stretch marks may appear.",
      tips: ["Glucose tolerance test for gestational diabetes",
             "Iron supplements continue",
             "Coconut oil for stretch marks",
             "Count fetal kicks daily after 24 weeks"],
      dangerSigns: ["No fetal movement", "Fluid leaking", "Contractions before 37 weeks"] },
    // THIRD TRIMESTER
    { week: 28, trimester: 3,
      babySize: "Eggplant",
      babyDev: "Eyes open! Baby responds to light and sound.",
      motherChanges: "Breathlessness. Heartburn. Difficulty sleeping.",
      tips: ["Kick count: 10 movements in 2 hours daily",
             "Sleep with pillow between knees",
             "Prepare hospital bag",
             "Discuss birth plan with doctor",
             "Enroll in Janani Suraksha Yojana if eligible"],
      dangerSigns: ["Decreased fetal movement", "Severe headache", "Visual disturbances", "Sudden weight gain"] },
    { week: 32, trimester: 3,
      babySize: "Squash",
      babyDev: "Baby gaining weight rapidly. Practicing breathing movements.",
      motherChanges: "Frequent urination returns. Swollen feet and ankles.",
      tips: ["Prenatal visit every 2 weeks now",
             "Avoid long travel if possible",
             "Pack hospital bag: documents, clothes, baby items",
             "Learn signs of labor"],
      dangerSigns: ["Bleeding", "Severe swelling of face/hands", "Blurred vision", "Severe headache"] },
    { week: 36, trimester: 3,
      babySize: "Papaya",
      babyDev: "Baby is nearly full term. Head may engage (drop) into pelvis.",
      motherChanges: "Easier to breathe as baby drops. Pelvic pressure increases.",
      tips: ["Weekly prenatal visits now",
             "Stay close to hospital",
             "Signs of labor: regular contractions, water breaking",
             "Breastfeeding preparation"],
      dangerSigns: ["Contractions every 5 minutes", "Water breaking", "Heavy bleeding", "No fetal movement"] },
    { week: 40, trimester: 3,
      babySize: "Watermelon",
      babyDev: "Baby is fully developed and ready to meet you!",
      motherChanges: "Due date! Cervix softening. Nesting instinct strong.",
      tips: ["Go to hospital when contractions 5 mins apart for 1 hour",
             "Call ASHA worker to accompany you",
             "Bring all documents: ANC card, ID, insurance",
             "Stay calm - you've got this!"],
      dangerSigns: ["No movement for 12 hours", "Heavy bleeding", "Severe headache", "Seizures - EMERGENCY CALL 108"] }
  ];

  const dangerSigns = [
    "Heavy vaginal bleeding at any time",
    "Severe headache that doesn't go away",
    "Blurred vision or seeing spots",
    "Severe swelling of face, hands, or feet",
    "Fits or convulsions (seizures)",
    "No fetal movement for more than 12 hours",
    "Fever above 101°F (38.3°C)",
    "Severe abdominal pain",
    "Fluid leaking from vagina before 37 weeks",
    "Contractions before 37 weeks (preterm labor)"
  ];

  useEffect(() => {
    if (lmpDate) {
      const lmp = new Date(lmpDate);
      const today = new Date();
      const weeksDiff = Math.floor((today - lmp) / (7 * 24 * 60 * 60 * 1000));
      const week = Math.min(Math.max(1, weeksDiff), 40);
      setCurrentWeek(week);
      setSelectedWeek(pregnancyData.find(d => d.week === week));
      setActiveTrimester(pregnancyData.find(d => d.week === week)?.trimester || 1);
    }
  }, [lmpDate]);

  const handleLmpChange = (date) => {
    setLmpDate(date);
    localStorage.setItem('medsaathi_lmp', date);
  };

  const calculateDueDate = () => {
    if (!lmpDate) return '';
    const lmp = new Date(lmpDate);
    const dueDate = new Date(lmp.getTime() + (280 * 24 * 60 * 60 * 1000));
    return dueDate.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const toggleVaccine = (vaccine) => {
    const updated = { ...vaccines, [vaccine]: !vaccines[vaccine] };
    setVaccines(updated);
    localStorage.setItem('medsaathi_vaccines', JSON.stringify(updated));
  };

  const getTrimesterRange = (trimester) => {
    switch(trimester) {
      case 1: return pregnancyData.filter(d => d.trimester === 1);
      case 2: return pregnancyData.filter(d => d.trimester === 2);
      case 3: return pregnancyData.filter(d => d.trimester === 3);
      default: return [];
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{t('preg_title')}</h1>
        <p className="text-gray-600">{t('preg_subtitle')}</p>
      </div>

      {/* LMP Calculator */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Calendar size={20} />
          {t('preg_lmp')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <input
              type="date"
              value={lmpDate}
              onChange={(e) => handleLmpChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          {lmpDate && (
            <div className="space-y-2">
              <div className="bg-teal-50 border border-teal-200 rounded-lg p-3">
                <p className="font-semibold text-teal-800">
                  {t('preg_current_week')} {currentWeek} ({currentWeek <= 12 ? t('preg_trimester1') : currentWeek <= 26 ? t('preg_trimester2') : t('preg_trimester3')})
                </p>
                <p className="text-teal-700 text-sm">Expected Due Date: {calculateDueDate()}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Current Week Card */}
      {selectedWeek && (
        <div className="bg-gradient-to-r from-teal-50 to-blue-50 border-2 border-teal-300 rounded-xl p-6 mb-6 shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                {t('preg_week')} {selectedWeek.week} - {selectedWeek.babySize}
              </h3>
              <p className="text-gray-600">Baby size comparison</p>
            </div>
            <div className="text-4xl">🤱</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Baby Development</h4>
              <p className="text-gray-700">{selectedWeek.babyDev}</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Your Body</h4>
              <p className="text-gray-700">{selectedWeek.motherChanges}</p>
            </div>
          </div>

          <div className="mt-4">
            <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <Info size={16} />
              {t('preg_tips')}
            </h4>
            <ul className="space-y-1">
              {selectedWeek.tips.map((tip, index) => (
                <li key={index} className="text-gray-700 flex items-start gap-2">
                  <span className="text-teal-600 mt-1">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {selectedWeek.dangerSigns.length > 0 && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
              <h4 className="font-semibold text-red-800 mb-2 flex items-center gap-2">
                <AlertTriangle size={16} />
                {t('preg_danger')}
              </h4>
              <ul className="space-y-1">
                {selectedWeek.dangerSigns.map((sign, index) => (
                  <li key={index} className="text-red-700 text-sm">• {sign}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Trimester Navigation */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Trimester Guide</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(trimester => (
            <button
              key={trimester}
              onClick={() => setActiveTrimester(trimester)}
              className={`p-4 rounded-lg border-2 transition-colors ${
                activeTrimester === trimester
                  ? 'border-teal-500 bg-teal-50'
                  : 'border-gray-200 hover:border-teal-300'
              }`}
            >
              <h4 className="font-semibold text-gray-800">
                {trimester === 1 ? t('preg_trimester1') : 
                 trimester === 2 ? t('preg_trimester2') : 
                 t('preg_trimester3')}
              </h4>
            </button>
          ))}
        </div>

        {/* Week Timeline */}
        <div className="mt-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {getTrimesterRange(activeTrimester).map(week => (
              <button
                key={week.week}
                onClick={() => setSelectedWeek(week)}
                className={`flex-shrink-0 w-16 h-16 rounded-lg border-2 flex flex-col items-center justify-center transition-colors ${
                  selectedWeek?.week === week.week
                    ? 'border-teal-500 bg-teal-500 text-white'
                    : 'border-gray-200 hover:border-teal-300'
                }`}
              >
                <span className="text-xs font-bold">{week.week}</span>
                <span className="text-xs">{week.babySize.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Danger Signs Panel */}
      <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6 mb-6 shadow-sm">
        <h3 className="text-lg font-bold text-red-800 mb-4 flex items-center gap-2">
          <AlertTriangle size={24} />
          {t('preg_danger_subtitle')}
        </h3>
        <ul className="space-y-2">
          {dangerSigns.map((sign, index) => (
            <li key={index} className="text-red-700 flex items-start gap-2">
              <span className="text-red-500 mt-1">•</span>
              {sign}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex gap-3">
          <button
            onClick={() => window.location.href = '/find-care'}
            className="flex-1 bg-red-600 text-white py-3 rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
          >
            <Phone size={20} />
            {t('preg_find_hospital')}
          </button>
          <button
            onClick={() => window.open('tel:108')}
            className="flex-1 bg-gray-800 text-white py-3 rounded-lg font-medium hover:bg-gray-900 transition-colors"
          >
            📞 Call 108
          </button>
        </div>
      </div>

      {/* Vaccine Schedule */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Shield size={20} />
          Vaccine Schedule During Pregnancy
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">TT1 (Tetanus Toxoid 1)</h4>
              <p className="text-sm text-gray-600">Before 20 weeks</p>
            </div>
            <button
              onClick={() => toggleVaccine('tt1')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                vaccines.tt1
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {vaccines.tt1 ? '✅ Done' : 'Mark Done'}
            </button>
          </div>
          <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">TT2 (Tetanus Toxoid 2)</h4>
              <p className="text-sm text-gray-600">4 weeks after TT1</p>
            </div>
            <button
              onClick={() => toggleVaccine('tt2')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                vaccines.tt2
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {vaccines.tt2 ? '✅ Done' : 'Mark Done'}
            </button>
          </div>
        </div>
      </div>

      {/* Important Contacts */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Important Contacts</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
            <Phone className="text-teal-600" size={20} />
            <div>
              <p className="font-semibold text-gray-800">Emergency</p>
              <p className="text-gray-600">108 - Ambulance</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
            <Phone className="text-blue-600" size={20} />
            <div>
              <p className="font-semibold text-gray-800">Women Helpline</p>
              <p className="text-gray-600">102 - 24/7 Support</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PregnancyCare;
