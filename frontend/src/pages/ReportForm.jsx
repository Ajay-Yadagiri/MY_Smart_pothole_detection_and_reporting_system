import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUpload, FaMapMarkerAlt, FaSpinner, FaTimes, FaCamera } from 'react-icons/fa';
import MapWidget from '../components/MapWidget';

const ReportForm = () => {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [location, setLocation] = useState({ lat: 20.5937, lng: 78.9629 });
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.log('Location access denied', err)
      );
    }

  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setError(null);
    }
  };

  const removeImage = () => {
    setImage(null);
    setPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) return alert('Please select an image first.');
    
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('image', image);
      formData.append('latitude', location.lat);
      formData.append('longitude', location.lng);
      formData.append('description', description);

      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const res = await fetch(`${API_URL}/api/complaints/submit`, {
        method: 'POST',
        body: formData,
      });
      
      const data = await res.json();
      if (res.ok) {
        navigate('/confirmation', { state: { complaint: data } });
      } else if (res.status === 409) {
        setError(data.detail);
      } else {
        alert('Error: ' + data.detail);
      }
    } catch (err) {
      alert('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-navy-light rounded-2xl shadow-xl border border-gray-800 p-6 md:p-8 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-accent/10 rounded-bl-full pointer-events-none" />
        <h2 className="text-3xl font-bold text-white mb-6 tracking-tight flex items-center gap-3">
          Report a Pothole
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Pothole Image</label>
            {!preview ? (
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-600 border-dashed rounded-xl cursor-pointer bg-gray-800/50 hover:bg-gray-800 hover:border-orange-accent/50 transition-all group relative">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <FaUpload className="w-10 h-10 mb-3 text-orange-accent group-hover:scale-110 transition-transform" />
                  <p className="mb-2 text-sm text-gray-400">
                    <span className="font-semibold text-orange-accent">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500">Camera access supported on mobile</p>
                </div>
                
                {/* Camera Icon in bottom right corner */}
                <div className="absolute bottom-4 right-4 bg-orange-accent/20 p-2.5 rounded-full border border-orange-accent/50 group-hover:bg-orange-accent/40 group-hover:scale-110 transition-all shadow-lg backdrop-blur-sm">
                  <FaCamera className="text-orange-accent w-5 h-5" />
                </div>

                <input id="dropzone-file" type="file" className="hidden" accept="image/*" capture="environment" onChange={handleImageChange} required />
              </label>
            ) : (
              <div className="relative w-full h-48 rounded-xl overflow-hidden shadow-lg border border-gray-700 group">
                <img src={preview} alt="Pothole" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <button type="button" onClick={removeImage} className="absolute top-2 right-2 bg-red-500/90 hover:bg-red-600 text-white p-2 text-sm rounded-full shadow-md z-10 transition-colors">
                  <FaTimes />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
              <FaMapMarkerAlt className="text-orange-accent" /> Your Location (Auto-detected)
            </label>
            <div className="h-48 md:h-64 rounded-xl border border-gray-600 bg-gray-800 flex items-center justify-center overflow-hidden">
              <MapWidget lat={location.lat} lng={location.lng} onLocationChange={(lat, lng) => setLocation({lat, lng})} />
            </div>
            <p className="text-xs text-gray-500 mt-2 italic text-center text-orange-accent/70">Drag the pin to adjust location precisely.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description (Optional)</label>
            <textarea
              rows="3"
              className="block w-full rounded-xl bg-gray-800/50 border border-gray-700 text-white shadow-sm focus:border-orange-accent focus:ring-1 focus:ring-orange-accent transition-all p-3"
              placeholder="E.g., Large pothole in the middle lane causing severe traffic..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setError(null);
              }}
            />
          </div>

          {error && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="p-4 bg-red-400/10 border border-red-500/50 rounded-xl text-red-400 text-sm font-medium flex items-center gap-3"
            >
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              {error}
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-sm text-lg font-bold text-white bg-orange-accent hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-navy focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_4px_20px_rgba(249,115,22,0.3)] hover:-translate-y-1"
          >
            {loading ? <span className="flex items-center gap-2"><FaSpinner className="animate-spin" /> Submitting Report...</span> : 'Submit Report'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default ReportForm;
