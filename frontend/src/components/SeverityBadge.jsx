import React from 'react';

const SeverityBadge = ({ severity }) => {
  const getColors = () => {
    switch(severity?.toLowerCase()) {
      case 'low':
        return 'bg-green-500/10 text-green-400 border border-green-500/20';
      case 'medium':
        return 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20';
      case 'high':
        return 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
      case 'critical':
        return 'bg-red-500/10 text-red-500 border border-red-500/20 animate-[pulse_2s_ease-in-out_infinite]';
      default:
        return 'bg-gray-500/10 text-gray-400 border border-gray-500/20';
    }
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getColors()}`}>
      {severity || 'Unknown'}
    </span>
  );
};

export default SeverityBadge;
