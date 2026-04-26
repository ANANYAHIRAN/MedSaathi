const supabase = require('../utils/supabase');

const getNearbyFacilities = async (req, res) => {
  const { type } = req.query; 

  try {
    let query = supabase.from('facilities').select('*');
    
    if (type) {
      query = query.eq('type', type);
    }

    const { data: facilities, error } = await query;

    if (error) throw error;

    res.json(facilities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getNearbyFacilities };
