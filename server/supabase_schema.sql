-- Run these commands in your Supabase SQL Editor

-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'Patient',
  language VARCHAR(50) DEFAULT 'English',
  lat FLOAT,
  lng FLOAT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Facilities Table
CREATE TABLE facilities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL,
  lat FLOAT NOT NULL,
  lng FLOAT NOT NULL,
  phone VARCHAR(50),
  district VARCHAR(255),
  state VARCHAR(255)
);

-- Symptom Logs Table
CREATE TABLE symptom_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  symptoms TEXT NOT NULL,
  ai_response JSONB,
  severity VARCHAR(50),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Referrals Table
CREATE TABLE referrals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID REFERENCES users(id) NOT NULL,
  asha_id UUID REFERENCES users(id),
  facility_id UUID REFERENCES facilities(id) NOT NULL,
  status VARCHAR(50) DEFAULT 'PENDING',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ASHA Patients Table
CREATE TABLE asha_patients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  asha_id UUID REFERENCES users(id) NOT NULL,
  patient_id UUID REFERENCES users(id) NOT NULL,
  severity_flag VARCHAR(50) DEFAULT 'GREEN',
  last_visit TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  notes TEXT
);
