const supabase = require('../utils/supabase');

const getPatientsByAsha = async (req, res) => {
  const { ashaId } = req.params;

  try {
    if (req.user.role !== 'ASHA' && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (req.user.role === 'ASHA' && req.user.id !== ashaId) {
      return res.status(403).json({ message: 'Can only view your own patients' });
    }

    // Supabase relation query (Assuming patient_id references users)
    const { data: patients, error } = await supabase
      .from('asha_patients')
      .select(`
        *,
        users:patient_id (name, phone, lat, lng)
      `)
      .eq('asha_id', ashaId);

    if (error) throw error;
    
    // Map data to match old format
    const formattedPatients = patients.map(p => ({
      ...p,
      patientId: p.users
    }));

    res.json(formattedPatients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getPatientsByAsha };
