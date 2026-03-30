import React from 'react';

const StatsCard = ({ title, value, colorClass }) => (
  <div className="bg-navy-light p-6 rounded-2xl shadow-lg border border-gray-800 relative overflow-hidden group hover:border-gray-600 transition-colors">
    <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 blur-xl ${colorClass}`} />
    <div className="flex items-center justify-between relative z-10">
      <div>
        <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">{title}</p>
        <h3 className="text-4xl font-black text-white">{value}</h3>
      </div>
      <div className={`w-3 h-3 rounded-full ${colorClass}`} />
    </div>
  </div>
);

export default StatsCard;
