require('dotenv').config();
const supabase = require('./utils/supabase');

const mockFacilities = [
  {
    name: 'City Central Hospital',
    type: 'Hospital',
    lat: 20.59,
    lng: 78.96,
    phone: '9876543210',
    district: 'Nagpur',
    state: 'Maharashtra'
  },
  {
    name: 'Rural Health Center',
    type: 'PHC',
    lat: 20.60,
    lng: 78.90,
    phone: '9876543211',
    district: 'Nagpur',
    state: 'Maharashtra'
  },
  {
    name: 'Green Cross Pharmacy',
    type: 'Pharmacy',
    lat: 20.58,
    lng: 78.98,
    phone: '9876543212',
    district: 'Nagpur',
    state: 'Maharashtra'
  }
];

const seedData = async () => {
  try {
    console.log('Clearing existing facilities...');
    // Be careful with delete in Supabase without a where clause.
    // For local testing or empty db, we can delete all using a dummy condition.
    const { error: deleteError } = await supabase
      .from('facilities')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');

    if (deleteError) throw deleteError;

    console.log('Inserting mock facilities...');
    const { error: insertError } = await supabase
      .from('facilities')
      .insert(mockFacilities);

    if (insertError) throw insertError;

    console.log('Mock facilities inserted successfully');
    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
