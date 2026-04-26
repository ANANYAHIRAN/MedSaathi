import React, { useState } from 'react';
import { X, Phone, Volume2 } from 'lucide-react';

const firstAidGuides = [
  {
    title: "Heart Attack",
    icon: "❤️",
    color: "red",
    steps: [
      "Call 108 immediately",
      "Make patient sit or lie in comfortable position",
      "Loosen tight clothing around neck and chest",
      "If conscious, give aspirin 325mg if available",
      "Do NOT give food or water",
      "Stay with patient until ambulance arrives",
      "If unconscious, start CPR"
    ],
    doNot: ["Do not leave patient alone", 
            "Do not give aspirin if allergic",
            "Do not let patient walk around"],
    callNumber: "108"
  },
  {
    title: "Snake Bite",
    icon: "🐍",
    color: "green",
    steps: [
      "Keep patient CALM and still - movement spreads venom",
      "Remove watches, rings, tight items near bite",
      "Mark the bite area with pen and note time",
      "Keep bitten limb BELOW heart level",
      "Cover bite with clean dry cloth",
      "Rush to nearest hospital with anti-venom",
      "Note snake description if safely possible"
    ],
    doNot: ["DO NOT cut the wound", 
            "DO NOT suck out venom",
            "DO NOT apply tourniquet",
            "DO NOT apply ice"],
    callNumber: "108"
  },
  {
    title: "Severe Burns",
    icon: "🔥",
    color: "orange",
    steps: [
      "Remove from source of burn immediately",
      "Cool burn with cool (not cold/ice) running water 10-20 mins",
      "Remove jewelry/clothing near burn area",
      "Cover loosely with clean non-fluffy material",
      "Do not pop blisters",
      "Give paracetamol for pain if available",
      "Go to hospital for burns larger than palm size"
    ],
    doNot: ["DO NOT use ice, butter, or toothpaste",
            "DO NOT use fluffy cotton",
            "DO NOT break blisters"],
    callNumber: "108"
  },
  {
    title: "Choking",
    icon: "🫁",
    color: "blue",
    steps: [
      "Ask: Are you choking? If yes, act immediately",
      "Tell them to cough forcefully",
      "Give 5 firm back blows between shoulder blades",
      "Give 5 abdominal thrusts (Heimlich maneuver)",
      "Alternate back blows and abdominal thrusts",
      "If unconscious, call 108 and start CPR",
      "For infants: use gentler back blows only"
    ],
    doNot: ["DO NOT do blind finger sweeps in mouth",
            "DO NOT give water"],
    callNumber: "108"
  },
  {
    title: "Stroke",
    icon: "🧠",
    color: "purple",
    steps: [
      "Use FAST test: Face drooping? Arm weakness? Speech slurred? Time to call 108",
      "Call 108 IMMEDIATELY - every minute matters",
      "Note exact time symptoms started",
      "Keep patient lying down, head slightly elevated",
      "Do NOT give food, water, or medicines",
      "Loosen tight clothing",
      "Stay calm and reassure patient"
    ],
    doNot: ["DO NOT give aspirin for stroke",
            "DO NOT let patient sleep it off",
            "DO NOT wait to see if it improves"],
    callNumber: "108"
  },
  {
    title: "Drowning",
    icon: "💧",
    color: "blue",
    steps: [
      "Call 108 immediately",
      "Remove from water safely (use rope/stick, not direct contact)",
      "Check breathing - if not breathing, start CPR",
      "30 chest compressions, 2 rescue breaths",
      "Place in recovery position if breathing",
      "Remove wet clothes, keep warm",
      "Do not leave alone even if they seem fine"
    ],
    doNot: ["DO NOT hang upside down to drain water",
            "DO NOT leave victim alone"],
    callNumber: "108"
  }
];

const FirstAid = () => {
  const [selectedGuide, setSelectedGuide] = useState(null);

  const speak = (guide) => {
    // Stop any existing speech
    window.speechSynthesis.cancel();
    
    const text = guide.steps.join('. ');
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-IN';
    u.rate = 0.8;
    window.speechSynthesis.speak(u);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
  };

  const closeModal = () => {
    stopSpeaking();
    setSelectedGuide(null);
  };

  const getColorClasses = (color) => {
    const colors = {
      red: 'bg-red-500 hover:bg-red-600',
      green: 'bg-green-500 hover:bg-green-600',
      orange: 'bg-orange-500 hover:bg-orange-600',
      blue: 'bg-blue-500 hover:bg-blue-600',
      purple: 'bg-purple-500 hover:bg-purple-600'
    };
    return colors[color] || 'bg-gray-500 hover:bg-gray-600';
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">First Aid Library</h1>
        <p className="text-gray-600">Emergency first aid guides for critical situations</p>
      </div>

      {/* Emergency Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {firstAidGuides.map((guide, index) => (
          <button
            key={index}
            onClick={() => setSelectedGuide(guide)}
            className={`p-6 rounded-xl text-white transition-all transform hover:scale-105 ${getColorClasses(guide.color)} shadow-lg`}
          >
            <div className="text-4xl mb-3">{guide.icon}</div>
            <h3 className="text-xl font-bold mb-2">{guide.title}</h3>
            <div className="text-sm opacity-90">Click to view steps →</div>
          </button>
        ))}
      </div>

      {/* Modal for Selected Guide */}
      {selectedGuide && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className={`p-6 text-white ${getColorClasses(selectedGuide.color)} rounded-t-2xl`}>
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-3xl mb-2">{selectedGuide.icon}</div>
                  <h2 className="text-2xl font-bold">{selectedGuide.title}</h2>
                </div>
                <button
                  onClick={closeModal}
                  className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Call 108 Button */}
              <button
                onClick={() => window.location.href = `tel:${selectedGuide.callNumber}`}
                className="w-full bg-red-500 text-white py-4 rounded-xl flex items-center justify-center gap-3 font-bold text-lg mb-6 hover:bg-red-600 transition-colors"
              >
                <Phone size={24} />
                📞 Call {selectedGuide.callNumber}
              </button>

              {/* Read Aloud Button */}
              <button
                onClick={() => speak(selectedGuide)}
                className="w-full bg-teal-500 text-white py-3 rounded-xl flex items-center justify-center gap-3 font-medium mb-6 hover:bg-teal-600 transition-colors"
              >
                <Volume2 size={20} />
                🔊 Read Aloud
              </button>

              {/* Steps */}
              <div className="mb-6">
                <h3 className="font-bold text-lg mb-4 text-gray-800">Emergency Steps:</h3>
                <ol className="space-y-3">
                  {selectedGuide.steps.map((step, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="flex-shrink-0 w-8 h-8 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center font-bold">
                        {index + 1}
                      </span>
                      <span className="text-gray-700 leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* DO NOT Section */}
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
                <h4 className="font-bold text-red-800 mb-2">❌ IMPORTANT: DO NOT</h4>
                <ul className="space-y-1">
                  {selectedGuide.doNot.map((item, index) => (
                    <li key={index} className="text-red-700 text-sm">• {item}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 text-center">
                <button
                  onClick={closeModal}
                  className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FirstAid;
