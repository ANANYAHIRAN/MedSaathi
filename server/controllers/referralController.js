const supabase = require('../utils/supabase');
const twilio = require('twilio');

const createReferral = async (req, res) => {
  const { ashaId, facilityId } = req.body;
  const patientId = req.user.id;

  try {
    const { data: referral, error } = await supabase
      .from('referrals')
      .insert([
        {
          patient_id: patientId,
          asha_id: ashaId || null,
          facility_id: facilityId,
          status: 'PENDING'
        }
      ])
      .select()
      .single();

    if (error) throw error;

    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      try {
        const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        await client.messages.create({
          body: `New Referral Created for Facility ID: ${facilityId}`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: '+919999999999' // mock
        });
      } catch (smsError) {
        console.error('Error sending SMS:', smsError);
      }
    }

    res.status(201).json(referral);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createReferral };
