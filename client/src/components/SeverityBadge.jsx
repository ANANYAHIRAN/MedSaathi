import React from 'react';

const SeverityBadge = ({ severity }) => {
  let bgColor = 'bg-gray-100';
  let textColor = 'text-gray-800';
  let label = 'Unknown';

  switch (severity?.toUpperCase()) {
    case 'MILD':
      bgColor = 'bg-mild/20';
      textColor = 'text-green-700';
      label = 'MILD SEVERITY';
      break;
    case 'MODERATE':
      bgColor = 'bg-moderate/20';
      textColor = 'text-amber-700';
      label = 'MODERATE SEVERITY';
      break;
    case 'EMERGENCY':
      bgColor = 'bg-emergency/20';
      textColor = 'text-red-700';
      label = 'EMERGENCY';
      break;
  }

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wider ${bgColor} ${textColor}`}>
      {label}
    </span>
  );
};

export default SeverityBadge;
