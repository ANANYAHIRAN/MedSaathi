const twilio = require('twilio');
const { VoiceResponse } = twilio.twiml;

// Simulated IVR endpoint for non-smartphone users
const handleIncomingCall = (req, res) => {
  const twiml = new VoiceResponse();

  // Basic IVR menu
  twiml.say(
    { voice: 'alice', language: 'en-IN' },
    'Welcome to MedSaathi, your health navigation assistant. ' +
    'If you are experiencing a severe emergency, please hang up and dial 1-0-8 immediately. ' +
    'Otherwise, please press 1 for symptom check, press 2 to find a nearby health center, or stay on the line to speak to an ASHA worker.'
  );

  twiml.gather({
    numDigits: 1,
    action: '/api/twilio/process-ivr',
    method: 'POST',
  });

  res.type('text/xml');
  res.send(twiml.toString());
};

const processIvr = (req, res) => {
  const twiml = new VoiceResponse();
  const digit = req.body.Digits;

  if (digit === '1') {
    twiml.say('Please describe your symptoms after the beep. Press hash when finished.');
    twiml.record({
      action: '/api/twilio/process-symptom-audio',
      maxLength: 30,
      finishOnKey: '#'
    });
  } else if (digit === '2') {
    twiml.say('We are locating the nearest Primary Health Center based on your caller ID. You will receive an SMS shortly.');
    // Here we would lookup user's location by phone number and send SMS
  } else {
    twiml.say('Transferring you to the nearest available ASHA worker.');
    // twiml.dial('+918888888888'); // Mock ASHA worker number
  }

  res.type('text/xml');
  res.send(twiml.toString());
};

module.exports = { handleIncomingCall, processIvr };
