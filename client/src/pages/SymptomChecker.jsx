import React, { useState } from 'react';
import axios from 'axios';
import ChatBubble from '../components/ChatBubble';
import SeverityBadge from '../components/SeverityBadge';
import { Send, Mic, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const SymptomChecker = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'Namaste! I am MedSaathi. Please tell me what symptoms you are experiencing today?' }
  ]);
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');

  const startVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice not supported in this browser. Use Chrome.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = selectedLanguage === 'हिंदी' ? 'hi-IN' :
                     selectedLanguage === 'தமிழ்' ? 'ta-IN' :
                     selectedLanguage === 'తెలుగు' ? 'te-IN' :
                     selectedLanguage === 'বাংলা' ? 'bn-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.start();
  };

  const getAIResponse = async (userMessage, conversationHistory) => {
  try {
    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}` 
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content: `You are MedSaathi, a compassionate health navigation assistant for rural and urban Indians. 
              STRICT RULES:
              - NEVER diagnose or prescribe medicines
              - ALWAYS ask follow-up questions (max 3 total)
              - After 3 questions, assess severity as exactly one of:
                SEVERITY: MILD or SEVERITY: MODERATE or SEVERITY: EMERGENCY
              - Keep responses SHORT (2-3 sentences max)
              - Speak simply, like talking to a village person
              - End every severity assessment with the exact text:
                SEVERITY: MILD or SEVERITY: MODERATE or SEVERITY: EMERGENCY
              - For chest pain ALWAYS say SEVERITY: EMERGENCY
              - Add disclaimer: This is not a medical diagnosis`
            },
            ...conversationHistory,
            { role: 'user', content: userMessage }
          ],
          max_tokens: 200,
          temperature: 0.3
        })
      }
    );
    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    // fallback to keyword matching if API fails
    return getFallbackResponse(userMessage);
  }
};

const getFallbackResponse = (userMessage) => {
  const symptoms = userMessage.toLowerCase();
  
  // Emergency conditions
  if (symptoms.includes('chest pain') || symptoms.includes('heart attack') || symptoms.includes('difficulty breathing')) {
    return 'This sounds serious. Please call 108 immediately. SEVERITY: EMERGENCY. This is not a medical diagnosis.';
  }
  
  // Moderate conditions
  if (symptoms.includes('fever') || symptoms.includes('headache') || symptoms.includes('stomach pain')) {
    return 'I understand you are experiencing discomfort. Can you tell me how long you have had these symptoms?';
  }
  
  // Mild conditions
  return 'Thank you for sharing. Can you describe your symptoms in more detail?';
};

const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const conversationHistory = messages.slice(1).map(msg => ({
        role: msg.role === 'ai' ? 'assistant' : 'user',
        content: msg.content
      }));
      
      const aiResponse = await getAIResponse(userMessage, conversationHistory);
      setMessages(prev => [...prev, { role: 'ai', content: aiResponse }]);
      
      // Parse for severity
      const severityMatch = aiResponse.match(/SEVERITY:\s*(MILD|MODERATE|EMERGENCY)/);
      if (severityMatch) {
        const severity = severityMatch[1];
        const analysisData = {
          severity,
          possibleCondition: null,
          emergencySteps: severity === 'EMERGENCY' ? ['Call 108 immediately', 'Go to nearest hospital'] : null,
          homeAdvice: severity === 'MILD' ? ['Rest and monitor symptoms', 'Drink plenty of water'] : null,
          disclaimer: 'This is not a medical diagnosis. Please consult a doctor.'
        };
        setAnalysisResult(analysisData);
        
        // Save to history
        const existingHistory = JSON.parse(localStorage.getItem('medsaathi_history') || '[]');
        const followUpAnswers = messages
          .slice(1)
          .filter(msg => msg.role === 'user')
          .slice(1)
          .map(msg => msg.content);
        
        const record = {
          id: Date.now(),
          date: new Date().toLocaleDateString('en-IN'),
          time: new Date().toLocaleTimeString('en-IN'),
          symptoms: userMessage,
          severity: severity,
          recommendation: aiResponse,
          followUpAnswers: followUpAnswers
        };
        
        localStorage.setItem('medsaathi_history', JSON.stringify([...existingHistory, record]));
      }

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'ai', content: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 h-[calc(100vh-64px)] flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Symptom Checker</h1>
        <p className="text-gray-500">Describe how you feel, and our AI will guide you.</p>
        
        {/* Language Selector */}
        <div className="flex flex-wrap gap-2 mt-4">
          {['English', 'हिंदी', 'தமிழ்', 'తెలుగు', 'বাংলা'].map((lang) => (
            <button
              key={lang}
              onClick={() => setSelectedLanguage(lang)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedLanguage === lang
                  ? 'bg-teal-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-grow bg-gray-50 rounded-2xl border border-gray-200 p-4 overflow-y-auto flex flex-col shadow-inner mb-4">
        {messages.map((msg, idx) => (
          <ChatBubble key={idx} message={msg.content} isAI={msg.role === 'ai'} />
        ))}
        {loading && (
          <div className="flex justify-start mb-4">
            <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-sm border border-gray-100 shadow-sm flex items-center gap-2 text-gray-400">
              <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
            </div>
          </div>
        )}
      </div>

      {analysisResult && (
        <div className="mb-4 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg">Assessment Summary</h3>
            <SeverityBadge severity={analysisResult.severity} />
          </div>
          
          {analysisResult.severity === 'EMERGENCY' && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4 rounded-r-lg">
              <div className="flex items-center gap-2 text-red-800 font-bold mb-2">
                <AlertTriangle size={20} /> IMMEDIATE ACTION REQUIRED
              </div>
              <ul className="list-disc pl-5 text-red-700 text-sm space-y-1">
                {analysisResult.emergencySteps?.map((step, i) => <li key={i}>{step}</li>)}
              </ul>
            </div>
          )}

          {analysisResult.severity === 'MILD' && (
            <div className="bg-green-50 p-4 rounded-lg mb-4">
              <h4 className="font-semibold text-green-800 mb-2">Home Advice:</h4>
              <ul className="list-disc pl-5 text-green-700 text-sm space-y-1">
                {analysisResult.homeAdvice?.map((step, i) => <li key={i}>{step}</li>)}
              </ul>
            </div>
          )}

          <div className="text-xs text-gray-500 italic mt-4 border-t pt-4">
            Disclaimer: {analysisResult.disclaimer || "This is an AI assessment, not a medical diagnosis. Please consult a doctor."}
          </div>

          {(analysisResult.severity === 'MODERATE' || analysisResult.severity === 'EMERGENCY') && (
            <Link to="/find-care" className="mt-4 w-full bg-primary text-white py-3 rounded-xl flex items-center justify-center gap-2 font-medium hover:bg-teal-700 transition-colors">
              Find Nearest Facility <ArrowRight size={18} />
            </Link>
          )}
        </div>
      )}

      <form onSubmit={handleSend} className="bg-white p-2 border border-gray-200 rounded-full shadow-sm flex items-center gap-2 focus-within:ring-2 focus-within:ring-primary/50 focus-within:border-primary transition-all">
        <button 
          type="button" 
          onClick={startVoice}
          disabled={loading}
          className={`p-3 transition-colors rounded-full hover:bg-gray-50 ${
            isListening 
              ? 'text-red-500 bg-red-50 animate-pulse' 
              : 'text-gray-400 hover:text-primary'
          }`}
        >
          <Mic size={20} />
          {isListening && <span className="text-xs ml-1">Listening...</span>}
        </button>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your symptoms here..." 
          className="flex-grow bg-transparent outline-none px-2 py-2"
          disabled={loading}
        />
        <button 
          type="submit" 
          disabled={!input.trim() || loading}
          className="bg-primary text-white p-3 rounded-full hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Send size={18} />
        </button>
      </form>
      
      {/* Powered by Groq AI Badge */}
      <div className="text-center mt-2">
        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
          Powered by Groq AI
        </span>
      </div>
    </div>
  );
};

export default SymptomChecker;
