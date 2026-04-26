import React, { useState, useEffect } from 'react';
import { Phone, Mic, Volume2, RefreshCw, Play, Pause, SkipForward } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const IvrDemo = () => {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [userInput, setUserInput] = useState('');
  const [callHistory, setCallHistory] = useState([]);
  const [showTranscript, setShowTranscript] = useState(false);

  const ivrFlow = [
    {
      id: 0,
      type: 'greeting',
      message: {
        en: "Welcome to MedSaathi Health Helpline. I am your AI health assistant. For service in English, press 1. हिंदी में सेवा के लिए, 2 दबाएं.",
        hi: "मेडसाथी हेल्थ हेल्पलाइन में आपका स्वागत है। मैं आपका AI हेल्थ असिस्टेंट हूं। English के लिए 1 दबाएं। हिंदी में सेवा के लिए, 2 दबाएं.",
        ta: "மெட்சாதி ஹெல்த் ஹெல்ப்லைனில் நீங்கள் வருகை தவிர்த்துகிறேன். நான் உங்கள் AI ஆரோக்கிய உதவியாளர். ஆங்கிலத்தில் சேவைக்கு 1 அழுத்தவும்.",
        te: "మెడ్‌సాథీ హెల్త్ హెల్ప్‌లైన్‌కి స్వాగతం. నేను మీ AI ఆరోగ్య సహాయకుడిని. ఆంగ్లంలో సేవల కోసం 1 నొక్కండి.",
        bn: "মেডসাথী হেলথ হেল্পলাইনে আপনাকে স্বাগতম। আমি আপনার AI স্বাস্থ্য সহকারী। ইংরেজিতে সেবার জন্য 1 চাপুন।"
      },
      options: [
        { key: '1', action: 'language_en', label: 'English' },
        { key: '2', action: 'language_hi', label: 'हिंदी' },
        { key: '3', action: 'language_ta', label: 'தமிழ்' },
        { key: '4', action: 'language_te', label: 'తెలుగు' },
        { key: '5', action: 'language_bn', label: 'বাংলা' }
      ]
    },
    {
      id: 1,
      type: 'main_menu',
      message: {
        en: "Thank you for choosing English. For symptom check, press 1. To find nearby healthcare, press 2. To speak with an ASHA worker, press 3. For emergency, press 9.",
        hi: "इंग्लिश चुनने के लिए धन्यवाद। लक्षण जांच के लिए 1 दबाएं। नजदीकी स्वास्थ्य सेवा खोजने के लिए 2 दबाएं। ASHA कार्यकर्ता से बात करने के लिए 3 दबाएं। आपातकाल के लिए 9 दबाएं।",
        ta: "ஆங்கிலத்தைத் தேர்ந்தீர்களுக்கு நன்றி. அறிகுறி சரிபார்ப்புக்கு 1 அழுத்தவும். அருகிலுள்ள சுகாதாரத்தைக் கண்டறிய 2 அழுத்தவும். ASA பணியாளருடன் பேச 3 அழுத்தவும். அவசரத்திற்கு 9 அழுத்தவும்.",
        te: "ఆంగ్లాన్ని ఎంచుకున్నందుకు ధన్యవాదాలు. లక్షణాల పరిశీలన కోసం 1 నొక్కండి. దగ్గరలోని ఆరోగ్య సంరక్షణ కోసం 2 నొక్కండి. ASA కార్మికతో మాట్లాడటానికి 3 నొక్కండి. అత్యవసరం కోసం 9 నొక్కండి.",
        bn: "ইংগরেজি বেছে নেওয়ার জন্য ধন্যবাদ। উপসর্গ পরীক্ষার জন্য 1 চাপুন। কাছাকাছি স্বাস্থ্যসেবা খুঁজতে 2 চাপুন। ASA কর্মীর সাথে কথা বলতে 3 চাপুন। জরুরি পরিস্থিতির জন্য 9 চাপুন।"
      },
      options: [
        { key: '1', action: 'symptoms', label: 'Symptom Check' },
        { key: '2', action: 'healthcare', label: 'Find Healthcare' },
        { key: '3', action: 'asha', label: 'ASHA Worker' },
        { key: '9', action: 'emergency', label: 'Emergency' }
      ]
    },
    {
      id: 2,
      type: 'symptoms',
      message: {
        en: "Please describe your symptoms clearly. For example: headache, fever, cough, or stomach pain. Press 1 to record your symptoms with voice. Press 2 to use keypad input.",
        hi: "कृपया अपने लक्षणों को स्पष्ट रूप से बताएं। उदाहरण: सिरदर्द, बुखार, खांसी, या पेट दर्द। आवाज में लक्षण रिकॉर्ड करने के लिए 1 दबाएं। कीपैड इनपुट के लिए 2 दबाएं।",
        ta: "தயவுசெய்து உங்கள் அறிகுறிகளை தெளிவாக விவரிக்கவும். உதாரணமாக: தலைவலி, காய்ச்சல், இருமல், அல்லது வயிற்று வலி. குரலில் அறிகுறிகளை பதிவு செய்ய 1 அழுத்தவும். கீபேட் உள்ளீட்டிற்கு 2 அழுத்தவும்.",
        te: "దయచేసి మీ లక్షణాలను స్పష్టంగా వివరించండి. ఉదాహరణకు: తలనొప్పి, జ్వరం, దగ్గు, లేదా జీర్ణకోశ నొప్పి. వాయిస్‌తో లక్షణాలను రికార్డ్ చేయడానికి 1 నొక్కండి. కీప్యాడ్ ఇన్‌పుట్ కోసం 2 నొక్కండి.",
        bn: "অনুগ্রহ করে আপনার উপসর্গগুলি স্পষ্টভাবে বর্ণনা করুন। উদাহরণস্বরূপ: মাথাব্যথা, জ্বর, কাশি, বা পেট ব্যথা। কণ্ঠস্বরে উপসর্গ রেকর্ড করতে 1 চাপুন। কীপ্যাড ইনপুটের জন্য 2 চাপুন।"
      },
      options: [
        { key: '1', action: 'voice_input', label: 'Voice Input' },
        { key: '2', action: 'keypad_input', label: 'Keypad Input' }
      ]
    },
    {
      id: 3,
      type: 'voice_recording',
      message: {
        en: "Recording started. Please speak clearly about your symptoms. Press # when finished.",
        hi: "रिकॉर्डिंग शुरू हो गई है। कृपया अपने लक्षणों के बारे में स्पष्ट रूप से बोलें। समाप्त होने पर # दबाएं।",
        ta: "பதிவு தொடங்கியது. தயவுசெய்து உங்கள் அறிகுறிகளைப் பற்றி தெளிவாகப் பேசுங்கள். முடிந்ததும் # அழுத்தவும்.",
        te: "రికార్డింగ్ ప్రారంభమైంది. దయచేసి మీ లక్షణాల గురించి స్పష్టంగా మాట్లాడండి. పూర్తయిన తర్వాత # నొక్కండి.",
        bn: "রেকর্ডিং শুরু হয়েছে। অনুগ্রহ করে আপনার উপসর্গগুলি সম্পর্কে স্পষ্টভাবে কথা বলুন। শেষ হলে # চাপুন।"
      },
      options: [
        { key: '#', action: 'finish_recording', label: 'Finish Recording' }
      ]
    },
    {
      id: 4,
      type: 'assessment',
      message: {
        en: "Based on your symptoms, our AI assessment suggests: Mild condition. Rest at home, stay hydrated, and monitor your symptoms. If symptoms worsen, visit nearest PHC. Press 1 to repeat assessment. Press 2 to find nearest healthcare. Press 9 for emergency.",
        hi: "आपके लक्षणों के आधार पर, हमारी AI आकलन से पता चलता है: हल्की स्थिति। घर पर आराम करें, हाइड्रेटेड रहें, और अपने लक्षणों पर नजर रखें। यदि लक्षण बिगड़ते हैं, तो नजदीकी PHC पर जाएं। आकलन दोहराने के लिए 1 दबाएं। नजदीकी स्वास्थ्य सेवा खोजने के लिए 2 दबाएं। आपातकाल के लिए 9 दबाएं।",
        ta: "உங்கள் அறிகுறிகளின் அடிப்படையில், எங்கள் AI மதிப்பீடு பரிந்துரைக்கிறது: லேசான நிலை. வீட்டில் ஓய்வெடுங்கள், நீரழுத்தமாக இருங்கள், மற்றும் உங்கள் அறிகுறிகளை கவனிக்கவும். அறிகுறிகள் மோசமடைந்தால், அருகிலுள்ள PHC க்குச் செல்லவும். மதிப்பீட்டை மீண்டும் செய்ய 1 அழுத்தவும். அருகிலுள்ள சுகாதாரத்தைக் கண்டறிய 2 அழுத்தவும். அவசரத்திற்கு 9 அழுத்தவும்.",
        te: "మీ లక్షణాల ఆధారంగా, మా AI అంచనా సూచిస్తుంది: తేలికపాటి పరిస్థితి. ఇంట్లో విశ్రాంతి తీసుకోండి, హైడ్రేటెడ్‌గా ఉండండి, మరియు మీ లక్షణాలను పర్యవేక్షించండి. లక్షణాలు మెరుగుతే దగ్గరలోని PHCకి వెళ్ళండి. అంచనాను పునరావృతించడానికి 1 నొక్కండి. దగ్గరలోని ఆరోగ్య సంరక్షణ కోసం 2 నొక్కండి. అత్యవసరం కోసం 9 నొక్కండి.",
        bn: "আপনার উপসর্গগুলির ভিত্তিতে, আমাদের AI মূল্যায়ন পরামর্শ দেয়: হালকা অবস্থা। বাড়িতে বিশ্রাম নিন, হাইড্রেটেড থাকুন, এবং আপনার উপসর্গগুলি পর্যবেক্ষণ করুন। যদি উপসর্গগুলি খারাপ হয়, নিকটবর্তী PHC-তে যান। মূল্যায়ন পুনরাবৃত্তি করতে 1 চাপুন। নিকটবর্তী স্বাস্থ্যসেবা খুঁজতে 2 চাপুন। জরুরি পরিস্থিতির জন্য 9 চাপুন।"
      },
      options: [
        { key: '1', action: 'repeat', label: 'Repeat' },
        { key: '2', action: 'find_healthcare', label: 'Find Healthcare' },
        { key: '9', action: 'emergency', label: 'Emergency' }
      ]
    },
    {
      id: 5,
      type: 'emergency',
      message: {
        en: "EMERGENCY! Connecting you to 108 ambulance service immediately. Please stay on the line. Your location will be shared with emergency services.",
        hi: "आपातकाल! आपको तुरंत 108 एम्बुलेंस सेवा से जोड़ रहे हैं। कृपया लाइन पर बने रहें। आपका स्थान आपातकाली सेवाओं के साथ साझा किया जाएगा।",
        ta: "அவசரநிலை! உடனடியாக 108 ஆம்புலன்ஸ் சேவையுடன் இணைத்து வருகிறோம். தயவுசெய்து வரியில் இருங்கள். உங்கள் இருப்பிடம் அவசர சேவைகளுடன் பகிரப்படும்.",
        te: "అత్యవరం! మిమ్మల్ని వెంటనే 108 ఆంబులెన్స్ సేవలకు అనుసంధానిస్తున్నాము. దయచేసి లైన్‌లో ఉండండి. మీ స్థానం అత్యవరం సేవలతో పంచేయబడుతుంది.",
        bn: "জরুরি! আপনাকে সঙ্গে সঙ্গে 108 অ্যাম্বুলেন্স পরিষেবার সাথে সংযোগ স্থাপন করা হচ্ছে। অনুগ্রহ করে লাইনে থাকুন। আপনার অবস্থানটি জরুরি পরিষেবার সাথে ভাগ করা হবে।"
      },
      options: []
    }
  ];

  useEffect(() => {
    if (isPlaying) {
      const timer = setTimeout(() => {
        setIsPlaying(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isPlaying]);

  const handleOptionPress = (action) => {
    const newHistory = [...callHistory, { step: currentStep, action, timestamp: new Date() }];
    setCallHistory(newHistory);

    switch (action) {
      case 'language_en':
        setSelectedLanguage('en');
        setCurrentStep(1);
        break;
      case 'language_hi':
        setSelectedLanguage('hi');
        setCurrentStep(1);
        break;
      case 'language_ta':
        setSelectedLanguage('ta');
        setCurrentStep(1);
        break;
      case 'language_te':
        setSelectedLanguage('te');
        setCurrentStep(1);
        break;
      case 'language_bn':
        setSelectedLanguage('bn');
        setCurrentStep(1);
        break;
      case 'symptoms':
        setCurrentStep(2);
        break;
      case 'healthcare':
        // Would navigate to find care page
        alert('Redirecting to Find Healthcare page...');
        break;
      case 'asha':
        alert('Connecting to ASHA worker...');
        break;
      case 'emergency':
        setCurrentStep(5);
        break;
      case 'voice_input':
        setCurrentStep(3);
        break;
      case 'keypad_input':
        setUserInput('User typed symptoms via keypad');
        setCurrentStep(4);
        break;
      case 'finish_recording':
        setUserInput('Voice recording completed');
        setCurrentStep(4);
        break;
      case 'repeat':
        setCurrentStep(2);
        break;
      case 'find_healthcare':
        alert('Redirecting to Find Healthcare page...');
        break;
      default:
        break;
    }
  };

  const handleKeypadInput = (key) => {
    if (key === '#') {
      setUserInput(prev => prev + '#');
      handleOptionPress('finish_recording');
    } else if (key === '*') {
      resetFlow();
    } else {
      setUserInput(prev => prev + key);
      const currentOptions = ivrFlow[currentStep]?.options || [];
      const option = currentOptions.find(opt => opt.key === key);
      if (option) {
        handleOptionPress(option.action);
      }
    }
  };

  const resetFlow = () => {
    setCurrentStep(0);
    setUserInput('');
    setCallHistory([]);
    setIsPlaying(false);
  };

  const currentIVRStep = ivrFlow[currentStep];
  const message = currentIVRStep?.message?.[selectedLanguage] || '';

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{t('ivr_title')}</h1>
        <p className="text-gray-600">{t('ivr_subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Phone Interface */}
        <div className="bg-gray-900 rounded-3xl p-6 shadow-2xl">
          <div className="bg-white rounded-2xl p-4 mb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-600">{t('ivr_connected')}</span>
              </div>
              <span className="text-sm text-gray-500">1800-MED-SAATHI</span>
            </div>

            {/* Message Display */}
            <div className="bg-gray-100 rounded-lg p-4 mb-4 min-h-[120px]">
              {isPlaying && (
                <div className="flex items-center gap-2 mb-2">
                  <Volume2 className="w-4 h-4 text-blue-500 animate-pulse" />
                  <span className="text-sm text-blue-500">{t('ivr_playing')}</span>
                </div>
              )}
              <p className="text-gray-800 leading-relaxed">{message}</p>
            </div>

            {/* User Input Display */}
            {userInput && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-blue-800">{t('ivr_you_entered')} {userInput}</p>
              </div>
            )}

            {/* Call Controls */}
            <div className="flex items-center justify-center gap-4 mb-4">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="bg-green-500 text-white p-3 rounded-full hover:bg-green-600 transition-colors"
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              </button>
              <button
                onClick={resetFlow}
                className="bg-gray-500 text-white p-3 rounded-full hover:bg-gray-600 transition-colors"
              >
                <RefreshCw size={20} />
              </button>
            </div>

            {/* Keypad */}
            <div className="grid grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(key => (
                <button
                  key={key}
                  onClick={() => handleKeypadInput(key)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-4 rounded-lg transition-colors text-lg"
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Flow Information */}
        <div className="space-y-6">
          {/* Current Options */}
          {currentIVRStep?.options && currentIVRStep.options.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-800 mb-4">{t('ivr_available_options')}</h3>
              <div className="space-y-2">
                {currentIVRStep.options.map(option => (
                  <button
                    key={option.key}
                    onClick={() => handleOptionPress(option.action)}
                    className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors flex items-center justify-between"
                  >
                    <span className="font-medium text-gray-800">{t('ivr_press')} {option.key}</span>
                    <span className="text-gray-600">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Call History */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800">{t('ivr_call_history')}</h3>
              <button
                onClick={() => setShowTranscript(!showTranscript)}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                {showTranscript ? t('ivr_hide_transcript') : t('ivr_show_transcript')} {t('ivr_transcript')}
              </button>
            </div>
            
            {callHistory.length > 0 ? (
              <div className="space-y-2">
                {callHistory.map((item, index) => (
                  <div key={index} className="text-sm text-gray-600 p-2 bg-gray-50 rounded">
                    <span className="font-medium">{t('ivr_step')} {item.step + 1}:</span> {item.action}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">{t('ivr_no_actions')}</p>
            )}
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="text-lg font-bold text-blue-800 mb-3">{t('ivr_how_to_use')}</h3>
            <ul className="space-y-2 text-blue-700 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                {t('ivr_click_play')}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                {t('ivr_use_keypad')}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                {t('ivr_press_restart')}
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                {t('ivr_press_finish')}
              </li>
            </ul>
          </div>

          {/* Language Info */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-6">
            <h3 className="text-lg font-bold text-green-800 mb-3">{t('ivr_supported_languages')}</h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-green-700">
              <div>• English</div>
              <div>• हिंदी (Hindi)</div>
              <div>• தமிழ் (Tamil)</div>
              <div>• తెలుగు (Telugu)</div>
              <div>• বাংলা (Bengali)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IvrDemo;
