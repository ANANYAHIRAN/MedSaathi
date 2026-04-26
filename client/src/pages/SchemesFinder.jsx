import React, { useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';

const schemes = [
  {
    name: "Ayushman Bharat - PMJAY",
    benefit: "₹5 lakh health insurance per family per year",
    eligibility: "BPL families, lower income groups",
    how: "Visit nearest Common Service Centre or call 14555",
    link: "https://pmjay.gov.in",
    category: "insurance",
    icon: "🏥"
  },
  {
    name: "Janani Suraksha Yojana (JSY)",
    benefit: "Cash assistance for institutional delivery. Rural: ₹1400, Urban: ₹1000",
    eligibility: "Pregnant women from BPL/SC/ST families",
    how: "Register with your ASHA worker",
    link: "https://nhm.gov.in",
    category: "maternal",
    icon: "🤱"
  },
  {
    name: "Pradhan Mantri Surakshit Matritva Abhiyan",
    benefit: "Free antenatal check-up on 9th of every month",
    eligibility: "All pregnant women",
    how: "Visit nearest govt health facility on 9th",
    link: "https://pmsma.nhm.gov.in",
    category: "maternal",
    icon: "👶"
  },
  {
    name: "Rashtriya Bal Swasthya Karyakram (RBSK)",
    benefit: "Free health screening for children 0-18 years",
    eligibility: "All children attending govt schools/anganwadis",
    how: "Contact nearest ASHA worker or school",
    link: "https://nhm.gov.in",
    category: "child",
    icon: "🧒"
  },
  {
    name: "National Mental Health Programme",
    benefit: "Free mental health services at PHC level",
    eligibility: "All citizens",
    how: "Visit nearest PHC, ask for mental health services",
    link: "https://nhm.gov.in",
    category: "mental",
    icon: "🧠"
  },
  {
    name: "Pradhan Mantri Jan Aushadhi Pariyojana",
    benefit: "Generic medicines at 50-90% lower prices",
    eligibility: "All citizens",
    how: "Find nearest Jan Aushadhi Kendra",
    link: "https://janaushadhi.gov.in",
    category: "medicine",
    icon: "💊"
  },
  {
    name: "Nikshay Poshan Yojana (TB)",
    benefit: "₹500/month nutritional support for TB patients",
    eligibility: "All TB patients notified in Nikshay portal",
    how: "Register at nearest govt TB clinic",
    link: "https://nikshay.in",
    category: "disease",
    icon: "🫁"
  },
  {
    name: "National Programme for Non-Communicable Diseases",
    benefit: "Free screening for diabetes, BP, cancer at PHCs",
    eligibility: "All citizens above 30 years",
    how: "Visit nearest PHC for free NCD screening",
    link: "https://nhm.gov.in",
    category: "screening",
    icon: "🔬"
  }
];

const categories = ['All', 'Insurance', 'Maternal', 'Child', 'Medicine', 'Disease', 'Mental Health'];

const SchemesFinder = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredSchemes = schemes.filter(scheme => {
    const matchesSearch = scheme.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scheme.benefit.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scheme.eligibility.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || 
                            (selectedCategory === 'Insurance' && scheme.category === 'insurance') ||
                            (selectedCategory === 'Maternal' && scheme.category === 'maternal') ||
                            (selectedCategory === 'Child' && scheme.category === 'child') ||
                            (selectedCategory === 'Medicine' && scheme.category === 'medicine') ||
                            (selectedCategory === 'Disease' && scheme.category === 'disease') ||
                            (selectedCategory === 'Mental Health' && scheme.category === 'mental');
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Government Health Schemes</h1>
        <p className="text-gray-600">Find health schemes and benefits available for Indian citizens</p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search schemes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === category
                ? 'bg-teal-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Schemes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredSchemes.map((scheme, index) => (
          <div key={index} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="text-3xl">{scheme.icon}</div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-800 mb-2">{scheme.name}</h3>
                
                {/* Benefit Box */}
                <div className="bg-teal-50 border border-teal-200 rounded-lg p-3 mb-3">
                  <p className="text-teal-700 font-medium text-sm">{scheme.benefit}</p>
                </div>

                <div className="space-y-2 mb-4">
                  <div>
                    <span className="font-semibold text-gray-700 text-sm">Eligibility:</span>
                    <p className="text-gray-600 text-sm">{scheme.eligibility}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700 text-sm">How to Apply:</span>
                    <p className="text-gray-600 text-sm">{scheme.how}</p>
                  </div>
                </div>

                <a
                  href={scheme.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-medium text-sm"
                >
                  Learn More
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredSchemes.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No schemes found</h3>
          <p className="text-gray-500">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
};

export default SchemesFinder;
