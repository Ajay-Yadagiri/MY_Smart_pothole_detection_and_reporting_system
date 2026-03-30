import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaMapMarkerAlt, FaSpinner, FaClock, FaCheckCircle } from 'react-icons/fa';
import SeverityBadge from '../components/SeverityBadge';
import { format } from 'date-fns';

const ComplaintDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  
  const [status, setStatus] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [assignedOfficer, setAssignedOfficer] = useState('');

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const token = localStorage.getItem('token');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const res = await fetch(`${API_URL}/api/admin/complaints/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        if (res.status === 401) navigate('/admin/login');
        throw new Error('Failed to load complaint');
      }
      const data = await res.json();
      setComplaint(data);
      setStatus(data.status);
      setInternalNotes(data.internal_notes || '');
      setAssignedOfficer(data.assigned_officer || '');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const res = await fetch(`${API_URL}/api/admin/complaints/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ status, internal_notes: internalNotes, assigned_officer: assignedOfficer })
      });
      if (res.ok) {
        alert('Complaint updated successfully');
        fetchComplaint();
      } else {
        alert('Failed to update complaint');
      }
    } catch (err) {
      console.error(err);
      alert('Network error');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <div className="min-h-[calc(100vh-64px)] flex justify-center items-center"><FaSpinner className="animate-spin text-5xl text-orange-accent" /></div>;
  }

  if (!complaint) {
    return <div className="min-h-screen flex justify-center items-center text-white">Complaint not found</div>;
  }

  const ai = complaint.ai_results || {};
  const isResolved = status === 'Resolved';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/admin/dashboard" className="inline-flex items-center text-gray-400 hover:text-white mb-6 transition-colors font-medium hover:-translate-x-1 duration-200">
        <FaArrowLeft className="mr-2" /> Back to Dashboard
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-6">
          <div className="bg-navy-light rounded-2xl overflow-hidden shadow-xl border border-gray-800 relative group">
            <img 
              src={complaint.image_url?.startsWith('/uploads') ? `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}${complaint.image_url}` : (complaint.image_url || 'https://via.placeholder.com/800x400/1e293b/94a3b8?text=No+Image')} 
              alt="Pothole" 
              className="w-full h-[400px] object-cover transition-transform duration-700 group-hover:scale-[1.02]" 
              onError={(e) => {
                 e.target.onerror = null; 
                 e.target.src="https://via.placeholder.com/800x400/1e293b/94a3b8?text=Image+Unavailable";
              }}
            />
            <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-gray-700 font-mono text-white text-sm font-bold shadow-lg">
              {complaint.complaint_id}
            </div>
          </div>

          <div className="bg-navy-light rounded-2xl p-6 shadow-xl border border-gray-800">
             <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2 flex items-center gap-2">
               AI Analysis <span className="text-xs font-normal text-gray-400 font-mono bg-gray-800 px-2 py-0.5 rounded">YOLOv8</span>
             </h3>
             <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-gray-400 text-sm mb-1 font-medium">Severity Assessment</p>
                  <SeverityBadge severity={ai.severity} />
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1 font-medium">Confidence Score</p>
                  <p className="text-white font-mono text-xl">{(ai.confidence * 100).toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1 font-medium">Estimated Size (cm)</p>
                  <p className="text-white font-mono">{ai.pothole_width_cm} W &times; {ai.pothole_height_cm} H</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1 font-medium">Vehicle Damage Risk</p>
                  <p className={`font-bold ${ai.damage_risk === 'High' ? 'text-red-400 animate-pulse' : 'text-green-400'}`}>{ai.damage_risk || 'Unknown'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-400 text-sm mb-1 font-medium">Deterioration Prediction</p>
                  <div className="text-gray-200 bg-gray-800/80 p-3.5 rounded-xl border border-gray-700 text-sm italic">
                    {ai.deterioration_prediction || 'N/A'}
                  </div>
                </div>
             </div>
          </div>
        </motion.div>

        <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-6">
          <div className="bg-navy-light rounded-2xl p-6 shadow-xl border border-gray-800">
             <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2">Report Details</h3>
             <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-gray-400 text-sm mb-1 flex items-center gap-1.5"><FaClock /> Submitted via Citizen App</p>
                    <p className="text-white font-medium">{format(new Date(complaint.submitted_at), 'MMMM d, yyyy \at h:mm a')}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-gray-400 text-sm mb-2 flex items-center gap-1.5"><FaMapMarkerAlt /> GPS Coordinates</p>
                  <a 
                    href={`https://maps.google.com/?q=${complaint.latitude},${complaint.longitude}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center text-blue-400 font-mono hover:text-blue-300 transition-colors bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/20"
                  >
                    {complaint.latitude.toFixed(6)}, {complaint.longitude.toFixed(6)}
                  </a>
                </div>

                {complaint.description && (
                  <div>
                    <p className="text-gray-400 text-sm mb-2">Citizen Description</p>
                    <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 text-gray-300 relative shadow-inner">
                       "{complaint.description}"
                    </div>
                  </div>
                )}
             </div>
          </div>

          <div className="bg-navy-light rounded-2xl p-6 shadow-xl border border-gray-800">
             <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-700 pb-2 flex items-center gap-2">
               Resolution Management {isResolved && <FaCheckCircle className="text-green-500" />}
             </h3>
             <form onSubmit={handleUpdate} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Resolution Status</label>
                  <select 
                    value={status} 
                    onChange={e => setStatus(e.target.value)}
                    className="block w-full rounded-xl bg-gray-800 border border-gray-700 text-white shadow-sm focus:border-orange-accent focus:ring-1 focus:ring-orange-accent py-3.5 px-4 font-bold transition-all focus:outline-none"
                  >
                    <option value="Pending">Pending Assignment</option>
                    <option value="In Progress">Maintenance In Progress</option>
                    <option value="Resolved">Resolved & Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Assigned Officer / Team</label>
                  <input
                    type="text"
                    className="block w-full rounded-xl bg-gray-800 border border-gray-700 text-white shadow-sm focus:border-orange-accent focus:ring-1 focus:ring-orange-accent px-4 py-3.5 transition-all focus:outline-none"
                    placeholder="e.g., RoadWorks Team Alpha"
                    value={assignedOfficer}
                    onChange={(e) => setAssignedOfficer(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Internal Admin Notes</label>
                  <textarea
                    rows="3"
                    className="block w-full rounded-xl bg-gray-800 border border-gray-700 text-white shadow-sm focus:border-orange-accent focus:ring-1 focus:ring-orange-accent px-4 py-3.5 transition-all focus:outline-none"
                    placeholder="Progress updates, materials used, etc."
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={updating}
                    className={`w-full flex justify-center py-4 px-4 rounded-xl font-bold text-white transition-all shadow-lg text-lg tracking-wide ${isResolved ? 'bg-green-600 hover:bg-green-500 shadow-green-600/20' : 'bg-orange-accent hover:bg-orange-500 shadow-orange-accent/30'} ${updating ? 'opacity-70 cursor-not-allowed' : 'hover:-translate-y-0.5'}`}
                  >
                    {updating ? <span className="flex items-center gap-2"><FaSpinner className="animate-spin" /> Updating...</span> : (isResolved ? 'Update Resolved Status' : 'Save Changes')}
                  </button>
                </div>
             </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ComplaintDetail;
