import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCamera, FaBrain, FaBolt } from 'react-icons/fa';

const Home = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-orange-accent/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      
      <motion.div 
        className="max-w-4xl mx-auto px-4 text-center z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-400">
          Spotted a Pothole? <br/>
          <span className="text-orange-accent">Report it in 60s.</span>
        </motion.h1>
        
        <motion.p variants={itemVariants} className="text-xl md:text-2xl text-gray-400 mb-10 max-w-2xl mx-auto font-light">
          Help fix our roads. One photo at a time. AI-driven severity analysis for faster resolution.
        </motion.p>
        
        <motion.div variants={itemVariants} className="mb-20">
          <Link to="/report" className="inline-block bg-orange-accent hover:bg-orange-500 text-white px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 shadow-[0_0_40px_rgba(249,115,22,0.4)] hover:shadow-[0_0_60px_rgba(249,115,22,0.6)] hover:-translate-y-1">
            Report Now &rarr;
          </Link>
        </motion.div>
        
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left mt-8">
          <div className="bg-navy-light/50 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-orange-accent/30 transition-colors">
            <FaCamera className="text-orange-accent text-3xl mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Upload Photo</h3>
            <p className="text-gray-400">Snap a picture of the pothole. We automatically detect your GPS location.</p>
          </div>
          <div className="bg-navy-light/50 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-orange-accent/30 transition-colors">
            <FaBrain className="text-orange-accent text-3xl mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">AI Analysis</h3>
            <p className="text-gray-400">Our YOLOv8 AI analyzes severity, volume, and potential vehicle damage risk instantly.</p>
          </div>
          <div className="bg-navy-light/50 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-orange-accent/30 transition-colors">
            <FaBolt className="text-orange-accent text-3xl mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Instant Alert</h3>
            <p className="text-gray-400">Authorities receive automated SMS and email alerts with all necessary triage data.</p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Home;
