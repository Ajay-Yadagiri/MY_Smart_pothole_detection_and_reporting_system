import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import StatsCard from '../components/StatsCard';
import ComplaintTable from '../components/ComplaintTable';
import MapWidget from '../components/MapWidget';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ total: 0, pending: 0, in_progress: 0, resolved: 0 });
  const [complaints, setComplaints] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterSeverity, setFilterSeverity] = useState('All');

  useEffect(() => {
    fetchData();
  }, [filterStatus, filterSeverity]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const headers = { Authorization: `Bearer ${token}` };

      // Stats
      const statsRes = await fetch(`${API_URL}/api/admin/stats`, { headers });
      if (statsRes.ok) setStats(await statsRes.json());

      // Complaints
      let url = `${API_URL}/api/admin/complaints?`;
      if (filterStatus !== 'All') url += `status=${filterStatus}&`;
      if (filterSeverity !== 'All') url += `severity=${filterSeverity}&`;

      const compRes = await fetch(url, { headers });
      if (compRes.ok) setComplaints(await compRes.json());
    } catch (e) {
      console.error(e);
    }
  };

  const getMarkerColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'low': return 'https://maps.google.com/mapfiles/ms/icons/green-dot.png';
      case 'medium': return 'https://maps.google.com/mapfiles/ms/icons/yellow-dot.png';
      case 'high': return 'https://maps.google.com/mapfiles/ms/icons/orange-dot.png';
      case 'critical': return 'https://maps.google.com/mapfiles/ms/icons/red-dot.png';
      default: return 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png';
    }
  };

  const mapMarkers = complaints
    .filter(c => c.status !== 'Resolved')
    .map(c => ({
      lat: c.latitude,
      lng: c.longitude,
      icon: getMarkerColor(c.ai_results?.severity),
      title: `${c.complaint_id} - ${c.ai_results?.severity}`
    }));

  const centerLat = mapMarkers.length > 0 ? mapMarkers[0].lat : 20.5937;
  const centerLng = mapMarkers.length > 0 ? mapMarkers[0].lng : 78.9629;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
    >
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Overview Dashboard</h1>
          <p className="text-gray-400 mt-2 font-medium">Real-time pothole reports and analytics.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard title="Total Reports" value={stats.total} colorClass="bg-blue-500" />
        <StatsCard title="Pending" value={stats.pending} colorClass="bg-orange-500" />
        <StatsCard title="In Progress" value={stats.in_progress} colorClass="bg-yellow-500" />
        <StatsCard title="Resolved" value={stats.resolved} colorClass="bg-green-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-1 h-[500px] bg-gray-800 rounded-2xl border border-gray-700 shadow-xl overflow-hidden p-1 relative">
           <MapWidget lat={centerLat} lng={centerLng} readOnly={true} markers={mapMarkers} />
           <div className="absolute bottom-4 left-4 right-4 bg-navy/90 backdrop-blur-md p-3 rounded-xl border border-gray-700 text-xs text-center flex justify-around">
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500"></div> Critical</span>
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-orange-500"></div> High</span>
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-500"></div> Med</span>
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"></div> Low</span>
           </div>
        </div>

        <div className="lg:col-span-2 flex flex-col h-[500px]">
          <div className="flex gap-4 mb-4">
            <select 
              value={filterStatus} 
              onChange={e => setFilterStatus(e.target.value)}
              className="bg-navy-light text-white font-medium text-sm border border-gray-700 rounded-xl px-4 py-2.5 focus:ring-orange-accent focus:border-orange-accent shadow-sm"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
            
            <select 
              value={filterSeverity} 
              onChange={e => setFilterSeverity(e.target.value)}
              className="bg-navy-light text-white font-medium text-sm border border-gray-700 rounded-xl px-4 py-2.5 focus:ring-orange-accent focus:border-orange-accent shadow-sm"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div className="flex-1 overflow-hidden">
             <ComplaintTable complaints={complaints} />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
