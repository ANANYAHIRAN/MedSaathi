require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/authRoutes');
const symptomRoutes = require('./routes/symptomRoutes');
const facilityRoutes = require('./routes/facilityRoutes');
const referralRoutes = require('./routes/referralRoutes');
const ashaRoutes = require('./routes/ashaRoutes');
const twilioRoutes = require('./routes/twilioRoutes');

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173', // Vite default port
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/referrals', referralRoutes);
app.use('/api/asha', ashaRoutes);
app.use('/api/twilio', twilioRoutes);

// Basic route for health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'MedSaathi API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
