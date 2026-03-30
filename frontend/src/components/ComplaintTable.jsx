import React from 'react';
import { Link } from 'react-router-dom';
import SeverityBadge from './SeverityBadge';
import { format } from 'date-fns';

const ComplaintTable = ({ complaints }) => {
  return (
    <div className="bg-navy-light rounded-2xl shadow-lg border border-gray-800 overflow-hidden h-full flex flex-col">
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-800/80 border-b border-gray-700">
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">ID</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Severity</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {complaints.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                  <div className="text-sm">No complaints found matching the criteria.</div>
                </td>
              </tr>
            ) : complaints.map((c) => (
              <tr key={c.complaint_id} className="hover:bg-gray-800/40 transition-colors group">
                <td className="px-6 py-4 font-mono text-sm text-gray-300 font-medium">
                  {c.complaint_id.split('-').slice(1).join('-')}
                </td>
                <td className="px-6 py-4 validate text-sm text-gray-400">
                  {format(new Date(c.submitted_at), 'MMM d, HH:mm')}
                </td>
                <td className="px-6 py-4">
                  <SeverityBadge severity={c.ai_results?.severity} />
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded shadow-sm text-xs font-bold uppercase tracking-wide ${
                    c.status === 'Resolved' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                    c.status === 'In Progress' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                    'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                  }`}>
                    {c.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <Link 
                    to={`/admin/complaint/${c.complaint_id}`}
                    className="text-orange-accent group-hover:text-orange-400 text-sm font-semibold transition-colors bg-orange-accent/10 px-3 py-1.5 rounded-lg opacity-80 group-hover:opacity-100"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComplaintTable;
