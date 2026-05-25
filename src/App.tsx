import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plane, HelpCircle, Mail, Globe, Users, ShieldAlert, CheckCircle2 } from 'lucide-react';
import Header from './components/Header';
import ApplicantPortal from './components/ApplicantPortal';
import RecruiterDashboard from './components/RecruiterDashboard';
import { Candidate, Role } from './types';
import { INITIAL_CANDIDATES } from './data/mockCandidates';

export default function App() {
  const [role, setRole] = useState<Role>('applicant');
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  // Load state from local storage or fall back to mock list
  useEffect(() => {
    const saved = localStorage.getItem('airasia_recruitment_candidates');
    if (saved) {
      try {
        setCandidates(JSON.parse(saved));
      } catch (e) {
        setCandidates(INITIAL_CANDIDATES);
      }
    } else {
      setCandidates(INITIAL_CANDIDATES);
    }
  }, []);

  // Save candidates state change to LocalStorage
  const saveCandidates = (updatedList: Candidate[]) => {
    setCandidates(updatedList);
    localStorage.setItem('airasia_recruitment_candidates', JSON.stringify(updatedList));
  };

  // Action: Add new applicant registered from Phase 1 Candidate Form
  const handleRegisterCandidate = (newCandidate: {
    name: string;
    email: string;
    gender: 'Male' | 'Female' | 'Other';
    education: "High School / Diploma" | "Bachelor's Degree" | "Master's Degree" | "Doctorate";
    height: number;
    weight: number;
    toeicScore: number;
    resumeName: string;
  }) => {
    const created: Candidate = {
      id: `c-user-${Date.now()}`,
      name: newCandidate.name,
      email: newCandidate.email,
      gender: newCandidate.gender,
      education: newCandidate.education,
      height: newCandidate.height,
      weight: newCandidate.weight,
      toeicScore: newCandidate.toeicScore,
      resumeName: newCandidate.resumeName,
      registrationDate: new Date().toISOString().slice(0, 10),
      phase: 1,
      status: 'Pending Screen',
      actualHeight: null,
      actualWeight: null,
      queueId: null,
      queueGroup: null,
      assessments: {
        grooming: 'Pending',
        communication: 'Pending',
        attitude: 'Pending',
      },
    };

    const updatedList = [created, ...candidates];
    saveCandidates(updatedList);
  };

  // Action: Update individual candidate
  const handleUpdateCandidate = (updatedCandidate: Candidate) => {
    const updatedList = candidates.map(c => c.id === updatedCandidate.id ? updatedCandidate : c);
    saveCandidates(updatedList);
  };

  // Action: Update a batch of candidates
  const handleUpdateCandidatesBatch = (updatedCandidates: Candidate[]) => {
    const updateIds = new Set(updatedCandidates.map(c => c.id));
    const updatedList = candidates.map(c => updateIds.has(c.id) ? updatedCandidates.find(uc => uc.id === c.id)! : c);
    saveCandidates(updatedList);
  };

  // Reset to static starter mock data
  const handleResetData = () => {
    if (window.confirm('Are you sure you want to restore the system to default mock candidate data? Any manual entries will be overridden.')) {
      saveCandidates(INITIAL_CANDIDATES);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans select-none antialiased text-zinc-800">
      
      {/* Top Header Navigation */}
      <Header currentRole={role} setRole={setRole} />

      {/* Main Container Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Animated Segmented Sections using AnimatePresence list */}
        <AnimatePresence mode="wait">
          {role === 'applicant' ? (
            <motion.div
              key="applicant-portal"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
            >
              <ApplicantPortal onRegister={handleRegisterCandidate} />
            </motion.div>
          ) : (
            <motion.div
              key="recruiter-dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
              className="space-y-6"
            >
              {/* Title Section Description */}
              <div className="bg-[#222222] text-white p-6 rounded-3xl border border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden shadow-xl">
                
                {/* Background decorative path */}
                <div className="absolute right-0 top-0 opacity-5 transform translate-x-14 -translate-y-12">
                  <Plane size={200} className="transform rotate-12" />
                </div>

                <div className="relative z-10 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E11B22] animate-ping shrink-0"></span>
                    <span className="text-[10px] text-zinc-400 font-mono tracking-widest uppercase font-extrabold">Live Recruitment Node</span>
                  </div>
                  <h2 className="text-3xl font-extrabold tracking-tight font-display text-white">
                    Recruiter Live Workspace
                  </h2>
                  <p className="text-zinc-400 text-xs leading-none">
                    Track daily candidate arrivals, update verified physical parameters, and review automatic batch groupings of 5 candidates.
                  </p>
                </div>
                
                {/* Quick Info Badge */}
                <div className="relative z-10 flex items-center space-x-3 bg-zinc-900 border border-zinc-800 px-4 py-2.5 rounded-2xl">
                  <div className="p-1 text-[#E11B22] bg-[#E11B22]/10 rounded-lg">
                    <Users size={16} />
                  </div>
                  <div className="text-left">
                    <span className="text-[9px] text-zinc-400 uppercase tracking-widest font-mono block">Node Registered</span>
                    <span className="text-xs font-mono font-bold text-white uppercase">{candidates.length} active logs</span>
                  </div>
                </div>

              </div>

              {/* Core Recruiter workspace */}
              <RecruiterDashboard 
                candidates={candidates} 
                onUpdateCandidate={handleUpdateCandidate} 
                onUpdateCandidatesBatch={handleUpdateCandidatesBatch}
                onResetData={handleResetData}
              />
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Global Bottom Footer Brand Info */}
      <footer className="bg-[#222222] text-zinc-500 text-xs py-8 border-t border-zinc-800/80 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold font-display text-zinc-200 tracking-wider">AirAsia Careers</span>
            <span className="text-zinc-700">|</span>
            <span>Intake Office Terminal 2</span>
          </div>
          <div className="flex gap-4 font-semibold text-zinc-400">
            <a href="#rules" className="hover:text-white transition-colors">Privacy Principles</a>
            <a href="#reg" className="hover:text-white transition-colors">AirAsia Standards</a>
            <span className="text-zinc-700 select-none">•</span>
            <span className="text-[10px] text-zinc-500 font-mono">System Node: ACTIVE</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
