import React from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

const Confirmation = () => {
  const location = useLocation();
  const complaint = location.state?.complaint;

  if (!complaint) {
    return <Navigate to="/report" replace />;
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-12 flex flex-col items-center justify-center min-h-[calc(100vh-64px)]">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="bg-navy-light rounded-3xl shadow-2xl border border-gray-800 p-8 w-full text-center relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-40 h-40 bg-green-500/10 rounded-bl-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-orange-accent/10 rounded-tr-full pointer-events-none" />

        <FaCheckCircle className="text-green-500 text-7xl mx-auto mb-6 drop-shadow-[0_0_15px_rgba(34,197,94,0.4)]" />
        
        <h2 className="text-3xl font-extrabold text-white mb-2">Report Submitted!</h2>
        <p className="text-gray-400 mb-8 font-medium">Thank you for making the roads safer.</p>
        
        <div className="bg-navy rounded-xl border border-gray-700 p-6 mb-8 text-left space-y-4 shadow-inner">
          <div className="flex justify-between items-center border-b border-gray-700/50 pb-3">
            <span className="text-gray-400 font-medium">Complaint ID</span>
            <span className="font-mono font-bold text-orange-accent bg-orange-accent/10 px-3 py-1 rounded-md">{complaint.complaint_id}</span>
          </div>
          <div className="flex justify-between items-center border-b border-gray-700/50 pb-3">
            <span className="text-gray-400 font-medium">Date & Time</span>
            <span className="text-gray-200">{new Date(complaint.submitted_at).toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400 font-medium">Status</span>
            <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-3 py-1 rounded-full text-xs font-bold font-sans uppercase tracking-wider">
              {complaint.status}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3 bg-blue-500/10 text-blue-300 p-4 rounded-xl text-left text-sm font-medium mb-8 border border-blue-500/20">
          <FaExclamationTriangle className="text-blue-400 shrink-0 mt-0.5 text-lg" />
          <p>
            Authorities have been instantly notified via SMS and email. Track your complaint status using the ID provided above.
          </p>
        </div>

        <Link
          to="/"
          className="inline-block w-full bg-gray-800 hover:bg-gray-700 text-white border border-gray-700 font-bold py-3.5 px-6 rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
        >
          Return Home
        </Link>
      </motion.div>
    </div>
  );
};

export default Confirmation;
