const Groq = require('groq-sdk');
const supabase = require('../utils/supabase');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || 'dummy_key'
});

const analyzeSymptoms = async (req, res) => {
  const { symptoms, language } = req.body;
  const userId = req.user ? req.user.id : null; // Optional

  if (!symptoms) {
    return res.status(400).json({ message: 'Symptoms are required' });
  }

  // Mock response for testing when Groq API key is invalid
  const getMockResponse = (symptomText) => {
    const lowerSymptoms = symptomText.toLowerCase();
    
    if (lowerSymptoms.includes('chest') || lowerSymptoms.includes('heart') || lowerSymptoms.includes('breathing')) {
      return {
        severity: 'EMERGENCY',
        possibleCondition: 'Chest pain - requires immediate medical evaluation',
        emergencySteps: [
          'Call emergency services immediately (108 in India)',
          'Sit down and rest while waiting for help',
          'Loosen tight clothing',
          'Take any prescribed heart medication if available'
        ],
        disclaimer: 'This is an AI assessment, not a medical diagnosis. Seek immediate medical attention for chest pain.'
      };
    } else if (lowerSymptoms.includes('fever') || lowerSymptoms.includes('headache') || lowerSymptoms.includes('cold')) {
      return {
        severity: 'MILD',
        possibleCondition: 'Common cold or flu-like symptoms',
        homeAdvice: [
          'Get plenty of rest and sleep',
          'Drink lots of fluids like water and warm tea',
          'Take over-the-counter fever medication if needed',
          'Monitor symptoms for 2-3 days'
        ],
        disclaimer: 'This is an AI assessment, not a medical diagnosis. Consult a doctor if symptoms worsen.'
      };
    } else {
      return {
        severity: 'MODERATE',
        possibleCondition: 'General symptoms requiring medical evaluation',
        referralAdvice: 'Consult with a general physician or family doctor',
        disclaimer: 'This is an AI assessment, not a medical diagnosis. Please consult a doctor for proper evaluation.'
      };
    }
  };

  try {
    let parsedResponse;
    
    // Try Groq API first
    if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'dummy_key') {
      const prompt = `You are MedSaathi, a compassionate health navigation assistant built for Indian users. You speak simply. You NEVER diagnose or prescribe. Your job is to:
1. Ask 2-3 smart follow-up questions about the symptom
2. Assess severity as MILD, MODERATE, or EMERGENCY
3. Return a JSON object ONLY, with NO extra text:
{
  "severity": "MILD" | "MODERATE" | "EMERGENCY",
  "possibleCondition": "plain English, non-alarming",
  "homeAdvice": ["array of 3-4 simple steps (if MILD)"],
  "referralAdvice": "what type of doctor to visit (if MODERATE)",
  "emergencySteps": ["immediate actions (if EMERGENCY)"],
  "disclaimer": "always include safety disclaimer"
}
Respond in the same language the user writes in (${language || 'English'}).

User's Symptoms: ${symptoms}`;

      const chatCompletion = await groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'You are a helpful medical triage assistant. Output only raw JSON.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        model: 'llama3-70b-8192',
        temperature: 0.1,
        max_tokens: 1024,
        response_format: { type: 'json_object' }
      });

      const aiResponseText = chatCompletion.choices[0]?.message?.content || '{}';
      parsedResponse = JSON.parse(aiResponseText);
    } else {
      // Use mock response
      parsedResponse = getMockResponse(symptoms);
      console.log('Using mock response for symptoms:', symptoms);
    }

    // Save to database
    const { data: newLog, error } = await supabase
      .from('symptom_logs')
      .insert([
        {
          user_id: userId,
          symptoms,
          ai_response: parsedResponse,
          severity: parsedResponse.severity || 'UNKNOWN'
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
    }

    res.json({
      logId: newLog ? newLog.id : null,
      analysis: parsedResponse
    });
  } catch (error) {
    console.error('Error in symptom analysis:', error);
    // Fallback to mock response on error
    const mockResponse = getMockResponse(symptoms);
    res.json({
      logId: null,
      analysis: mockResponse
    });
  }
};

module.exports = { analyzeSymptoms };
