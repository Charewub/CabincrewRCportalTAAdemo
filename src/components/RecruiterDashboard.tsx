import React, { useState } from 'react';
import { 
  Filter, SlidersHorizontal, UserCheck, Activity, Award, Crown, Check, X, 
  ChevronRight, Calendar, Download, RefreshCw, Layers, Info, Sparkles
} from 'lucide-react';
import { Candidate, RecruiterTab, CandidateAssessments } from '../types';

interface RecruiterDashboardProps {
  candidates: Candidate[];
  onUpdateCandidate: (updatedCandidate: Candidate) => void;
  onUpdateCandidatesBatch: (updatedCandidates: Candidate[]) => void;
  onResetData: () => void;
}

export default function RecruiterDashboard({ 
  candidates, 
  onUpdateCandidate, 
  onUpdateCandidatesBatch,
  onResetData
}: RecruiterDashboardProps) {
  // Navigation active tab
  const [activeTab, setActiveTab] = useState<RecruiterTab>('pre-screening');

  // Multi-fields filter state for Phase 1 (Pre-Screening)
  const [minToeic, setMinToeic] = useState<number>(650);
  const [minHeight, setMinHeight] = useState<number>(157);
  const [filterEducation, setFilterEducation] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Local state for Verification Form inputs (Phase 2 On-Site)
  const [editWeights, setEditWeights] = useState<Record<string, number>>({});
  const [editHeights, setEditHeights] = useState<Record<string, number>>({});

  // Statistics calculation
  const totalApplicants = candidates.length;
  const checkedInToday = candidates.filter(c => c.status === 'Checked In' || c.phase >= 3).length;
  const eliminatedCount = candidates.filter(c => c.status === 'Eliminated').length;
  const approvedPreScreen = candidates.filter(c => c.phase === 2 && c.status === 'Approved').length;
  const shortlistedFinalCount = candidates.filter(c => c.status === 'Shortlisted').length;

  // Real-time BMI Helper
  const calculateBmi = (weightKg: number, heightCm: number) => {
    const heightM = heightCm / 100;
    return heightM > 0 ? (weightKg / (heightM * heightM)).toFixed(1) : 'N/A';
  };

  // Phase 1 Filter Function
  const phase1Candidates = candidates.filter(c => c.phase === 1);
  const filteredPhase1 = phase1Candidates.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesToeic = c.toeicScore >= minToeic;
    const matchesHeight = c.height >= minHeight;
    const matchesEducation = filterEducation === 'All' || c.education === filterEducation;
    return matchesSearch && matchesToeic && matchesHeight && matchesEducation;
  });

  // Action: Approve pre-screening candidate -> Phase 2
  const handleApprovePreScreen = (id: string) => {
    const candidate = candidates.find(c => c.id === id);
    if (candidate) {
      const updated = { 
        ...candidate, 
        phase: 2 as 2, 
        status: 'Approved' as 'Approved' 
      };
      onUpdateCandidate(updated);
    }
  };

  // Action: Reject pre-screening candidate
  const handleRejectPreScreen = (id: string) => {
    const candidate = candidates.find(c => c.id === id);
    if (candidate) {
      const updated = { 
        ...candidate, 
        status: 'Rejected' as 'Rejected' 
      };
      onUpdateCandidate(updated);
    }
  };

  // Action: On-Site Check In -> Assign queue ID and automatic grouping into batches of 5 candidates
  const handleCheckInAndGenerateQueue = (id: string) => {
    const candidate = candidates.find(c => c.id === id);
    if (!candidate) return;

    // Retrieve input values, fall back to registered metrics if empty
    const actualH = editHeights[id] || candidate.height;
    const actualW = editWeights[id] || candidate.weight;

    // Retrieve current max queue ID already assigned
    const assignedWithQueue = candidates.filter(c => c.queueId !== null);
    let nextQueueNum = assignedWithQueue.length + 1;
    const queueIdStr = `AQ-${String(nextQueueNum).padStart(3, '0')}`;

    // Compute Batch/Group size: 5 candidates per batch limit
    const batchIndex = Math.floor((nextQueueNum - 1) / 5);
    const batchAlphabet = String.fromCharCode(65 + batchIndex); // A, B, C...
    const queueGroupStr = `Batch ${batchAlphabet}`;

    const updated: Candidate = {
      ...candidate,
      phase: 3, // Advance to Phase 3 right away for assessment
      status: 'Checked In',
      actualHeight: actualH,
      actualWeight: actualW,
      queueId: queueIdStr,
      queueGroup: queueGroupStr,
      assessments: {
        grooming: 'Pending',
        communication: 'Pending',
        attitude: 'Pending'
      }
    };

    onUpdateCandidate(updated);
  };

  // Action: Toggle Phase 3 assessment checklists (grooming, communication, attitude)
  const handleToggleAssessment = (candidateId: string, criteria: keyof CandidateAssessments, value: 'Pass' | 'Fail') => {
    const candidate = candidates.find(c => c.id === candidateId);
    if (!candidate) return;

    // Toggle logic: click already state toggles to 'Pending', else state becomes chosen value
    const currentVal = candidate.assessments[criteria];
    const newVal = currentVal === value ? 'Pending' : value;

    const updatedAssessments = {
      ...candidate.assessments,
      [criteria]: newVal
    };

    // If any criteria is Fail -> Candidate's overall status is instantly ELIMINATED!
    // If all three criteria are Pass -> Status becomes Shortlisted in Phase 4!
    // Else, status remains Checked In
    let overallStatus: Candidate['status'] = 'Checked In';
    let phaseVal: Candidate['phase'] = 3;

    if (
      updatedAssessments.grooming === 'Fail' ||
      updatedAssessments.communication === 'Fail' ||
      updatedAssessments.attitude === 'Fail'
    ) {
      overallStatus = 'Eliminated';
    } else if (
      updatedAssessments.grooming === 'Pass' &&
      updatedAssessments.communication === 'Pass' &&
      updatedAssessments.attitude === 'Pass'
    ) {
      overallStatus = 'Shortlisted';
      phaseVal = 4;
    }

    const updatedCandidate: Candidate = {
      ...candidate,
      phase: phaseVal,
      status: overallStatus,
      assessments: updatedAssessments
    };

    onUpdateCandidate(updatedCandidate);
  };

  // Action: Schedule Final Interview (celebratory state notification)
  const handleScheduleInterview = (name: string, queueId: string) => {
    alert(`🎉 Successfully scheduled final cabin crew interview for ${name} [${queueId}]. An automated invitation email has been sent by AirAsia HR.`);
  };

  // Action: Generate actual CSV download of finalists
  const handleExportCSV = () => {
    const finalists = candidates.filter(c => c.status === 'Shortlisted');
    if (finalists.length === 0) {
      alert("No finalists available to export. Standard process: advance applicants through assessments to Phase 4.");
      return;
    }

    // Generate real CSV rows
    const csvContent = [
      ["Queue ID", "Full Name", "Email", "Gender", "Education", "TOEIC Score", "Verified Height (cm)", "Verified Weight (kg)", "Verified BMI"],
      ...finalists.map(f => [
        f.queueId,
        f.name,
        f.email,
        f.gender,
        f.education,
        f.toeicScore,
        f.actualHeight,
        f.actualWeight,
        calculateBmi(f.actualWeight || f.weight, f.actualHeight || f.height)
      ])
    ].map(row => row.map(val => `"${val}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `AirAsia_CabinCrew_Shortlist_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8" id="recruiter-dashboard-host">
      
      {/* Dynamic Statistics Block */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric Card 1 */}
        <div className="bg-white rounded-2xl border border-zinc-100 p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Registrations</span>
            <span className="p-1.5 bg-zinc-100 text-zinc-600 rounded-lg"><Info size={16} /></span>
          </div>
          <p className="text-3xl font-extrabold text-zinc-800 tracking-tight mt-2">{totalApplicants}</p>
          <span className="text-[10px] text-zinc-500 block mt-1 font-medium">Accumulated candidates in workflow</span>
        </div>

        {/* Metric Card 2 */}
        <div className="bg-white rounded-2xl border border-zinc-100 p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start text-indigo-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Checked In Today</span>
            <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg"><UserCheck size={16} /></span>
          </div>
          <p className="text-3xl font-extrabold text-indigo-700 tracking-tight mt-2">{checkedInToday}</p>
          <span className="text-[10px] text-indigo-500 block mt-1 font-medium">Arrived and verified on venue</span>
        </div>

        {/* Metric Card 3 */}
        <div className="bg-white rounded-2xl border border-zinc-100 p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start text-rose-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Eliminated</span>
            <span className="p-1.5 bg-rose-50 text-rose-600 rounded-lg"><X size={16} /></span>
          </div>
          <p className="text-3xl font-extrabold text-rose-600 tracking-tight mt-2">{eliminatedCount}</p>
          <span className="text-[10px] text-rose-400 block mt-1 font-semibold">Failed standards physical / attitude</span>
        </div>

        {/* Metric Card 4 */}
        <div className="bg-white rounded-2xl border border-[#E11B22]/10 p-5 shadow-sm hover:shadow-md transition-shadow bg-gradient-to-br from-white to-red-50/20">
          <div className="flex justify-between items-start text-[#E11B22]">
            <span className="text-xs font-bold uppercase tracking-wider">Final Shortlist</span>
            <span className="p-1.5 bg-[#E11B22]/10 text-[#E11B22] rounded-lg"><Crown size={16} /></span>
          </div>
          <p className="text-3xl font-extrabold text-[#E11B22] tracking-tight mt-2">{shortlistedFinalCount}</p>
          <span className="text-[10px] text-[#E11B22] block mt-1 font-bold">Passed all 3 selection matrices</span>
        </div>
      </div>

      {/* Main Workflow Layout Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Workflow Steps Navigator */}
        <div className="lg:col-span-3 space-y-3">
          <span className="text-xs font-black text-zinc-400 uppercase tracking-widest pl-2 block">Recruitment Stages</span>
          
          <nav className="space-y-1">
            {/* Step 1: Pre-Screening */}
            <button
              onClick={() => setActiveTab('pre-screening')}
              id="recruiter-tab-pre-screening"
              className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 ${
                activeTab === 'pre-screening'
                  ? 'bg-gradient-to-r from-[#222222] to-zinc-800 text-white shadow-lg'
                  : 'bg-white hover:bg-zinc-50 border border-zinc-100 text-zinc-700'
              }`}
            >
              <div className="flex items-center space-x-3.5">
                <SlidersHorizontal size={18} className={activeTab === 'pre-screening' ? 'text-[#E11B22]' : 'text-zinc-400'} />
                <div className="text-left">
                  <span className="text-xs font-bold block leading-none">Phase 1: Pre-Screening</span>
                  <span className="text-[10px] text-zinc-400 block mt-1 leading-none">Filter & approve candidates</span>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                activeTab === 'pre-screening' ? 'bg-[#E11B22] text-white' : 'bg-zinc-100 text-zinc-600'
              }`}>{phase1Candidates.filter(c => c.status === 'Pending Screen').length}</span>
            </button>

            {/* Step 2: On-Site Day */}
            <button
              onClick={() => setActiveTab('on-site')}
              id="recruiter-tab-on-site"
              className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 ${
                activeTab === 'on-site'
                  ? 'bg-gradient-to-r from-[#222222] to-zinc-800 text-white shadow-lg'
                  : 'bg-white hover:bg-zinc-50 border border-zinc-100 text-zinc-700'
              }`}
            >
              <div className="flex items-center space-x-3.5">
                <UserCheck size={18} className={activeTab === 'on-site' ? 'text-[#E11B22]' : 'text-zinc-400'} />
                <div className="text-left">
                  <span className="text-xs font-bold block leading-none">Phase 2: On-Site Day</span>
                  <span className="text-[10px] text-zinc-400 block mt-1 leading-none">Actual checks & queueing</span>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                activeTab === 'on-site' ? 'bg-[#E11B22] text-white' : 'bg-zinc-100 text-zinc-600'
              }`}>{approvedPreScreen}</span>
            </button>

            {/* Step 3: Assessment Center */}
            <button
              onClick={() => setActiveTab('assessment')}
              id="recruiter-tab-assessment"
              className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 ${
                activeTab === 'assessment'
                  ? 'bg-gradient-to-r from-[#222222] to-zinc-800 text-white shadow-lg'
                  : 'bg-white hover:bg-zinc-50 border border-zinc-100 text-zinc-700'
              }`}
            >
              <div className="flex items-center space-x-3.5">
                <Activity size={18} className={activeTab === 'assessment' ? 'text-[#E11B22]' : 'text-zinc-400'} />
                <div className="text-left">
                  <span className="text-xs font-bold block leading-none">Phase 3: Assessment</span>
                  <span className="text-[10px] text-zinc-400 block mt-1 leading-none">3 elimination tests</span>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                activeTab === 'assessment' ? 'bg-[#E11B22] text-white' : 'bg-zinc-100 text-zinc-600'
              }`}>{candidates.filter(c => c.phase === 3 && c.status === 'Checked In').length}</span>
            </button>

            {/* Step 4: Final Summary Dashboard */}
            <button
              onClick={() => setActiveTab('finalists')}
              id="recruiter-tab-finalists"
              className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all duration-300 ${
                activeTab === 'finalists'
                  ? 'bg-gradient-to-r from-[#222222] to-zinc-800 text-white shadow-lg'
                  : 'bg-white hover:bg-zinc-50 border border-zinc-100 text-zinc-700'
              }`}
            >
              <div className="flex items-center space-x-3.5">
                <Crown size={18} className={activeTab === 'finalists' ? 'text-[#E11B22]' : 'text-zinc-400'} />
                <div className="text-left">
                  <span className="text-xs font-bold block leading-none">Phase 4: Final Shortlist</span>
                  <span className="text-[10px] text-zinc-400 block mt-1 leading-none">Celebratory review list</span>
                </div>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                activeTab === 'finalists' ? 'bg-[#E11B22] text-white' : 'bg-zinc-100 text-zinc-600'
              }`}>{shortlistedFinalCount}</span>
            </button>
          </nav>

          <div className="pt-6 border-t border-zinc-100 mt-6 text-center">
            <button
              onClick={onResetData}
              className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 rounded-xl transition-all inline-flex items-center gap-1.5"
            >
              <RefreshCw size={12} />
              Reset To Initial Demo Data
            </button>
          </div>
        </div>

        {/* Right Tab Content Display Area */}
        <div className="lg:col-span-9 bg-white rounded-3xl shadow-xl border border-zinc-100 p-8 min-h-[500px]">
          
          {/* PHASE 1: PRE-SCREENING PORTAL TAB */}
          {activeTab === 'pre-screening' && (
            <div className="space-y-6" id="view-phase-1">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 pb-4">
                <div>
                  <h3 className="text-2xl font-black text-zinc-950 font-display">Online Pre-Screening Panel</h3>
                  <p className="text-zinc-400 text-xs mt-1">Review registrations, calculate physical thresholds and pass candidates with eligible heights & TOEIC levels.</p>
                </div>
              </div>

              {/* Advanced Interactive Filters Accordion Box */}
              <div className="bg-zinc-50 rounded-2xl border border-zinc-200/60 p-5 space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-zinc-700 tracking-wide uppercase">
                  <span className="flex items-center gap-1"><Filter size={14} className="text-[#E11B22]" /> Recruitment Qualification Threshold Filters</span>
                  <span className="text-[10px] bg-white text-zinc-500 select-none border border-zinc-200 px-2 py-0.5 rounded-md">Interactive</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  {/* Min TOEIC slider filter */}
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-500 uppercase mb-1.5">Min TOEIC: {minToeic}</label>
                    <input
                      type="range"
                      min="500"
                      max="900"
                      step="50"
                      value={minToeic}
                      onChange={(e) => setMinToeic(parseInt(e.target.value))}
                      className="w-full accent-[#E11B22]"
                    />
                    <span className="text-[10px] text-zinc-400 block mt-1">Official threshold is usually 650</span>
                  </div>

                  {/* Min Height filter */}
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-500 uppercase mb-1.5">Min Height: {minHeight} cm</label>
                    <input
                      type="range"
                      min="150"
                      max="175"
                      step="1"
                      value={minHeight}
                      onChange={(e) => setMinHeight(parseInt(e.target.value))}
                      className="w-full accent-zinc-700"
                    />
                    <span className="text-[10px] text-zinc-400 block mt-1">Females require 157cm+</span>
                  </div>

                  {/* Education level dropdown */}
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-500 uppercase mb-1.5">Education Required</label>
                    <select
                      value={filterEducation}
                      onChange={(e) => setFilterEducation(e.target.value)}
                      className="w-full bg-white border border-zinc-200 rounded-lg py-1.5 px-2.5 text-xs focus:ring-1 focus:ring-[#E11B22] font-semibold text-zinc-700"
                    >
                      <option value="All">All Levels</option>
                      <option value="High School / Diploma">High School / Diploma +</option>
                      <option value="Bachelor's Degree">Bachelor's Degree +</option>
                      <option value="Master's Degree">Master's Degree +</option>
                    </select>
                  </div>

                  {/* Search query field */}
                  <div>
                    <label className="block text-[11px] font-bold text-zinc-500 uppercase mb-1.5">Specific Name / Email</label>
                    <input
                      type="text"
                      placeholder="Search candidate..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white border border-zinc-200 rounded-lg py-1.5 px-3 text-xs focus:ring-1 focus:ring-[#E11B22]"
                    />
                  </div>
                </div>
              </div>

              {/* Data Table */}
              <div className="overflow-x-auto border border-zinc-100 rounded-2xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#222222] text-zinc-300 font-bold">
                    <tr>
                      <th className="p-4 rounded-tl-2xl">FullName & Education</th>
                      <th className="p-4">Stature (Height/Weight)</th>
                      <th className="p-4">Est. BMI</th>
                      <th className="p-4">TOEIC English</th>
                      <th className="p-4 text-center">Status Badge</th>
                      <th className="p-4 text-right rounded-tr-2xl">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredPhase1.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center p-8 text-zinc-400 text-xs italic font-medium">
                          No Phase 1 candidates match selected threshold filters. Register a candidate manually on the applicant page, or clear filters.
                        </td>
                      </tr>
                    ) : (
                      filteredPhase1.map((candidate) => {
                        const bmiValue = calculateBmi(candidate.weight, candidate.height);
                        const passesHeight = candidate.height >= minHeight;
                        const passesToeic = candidate.toeicScore >= minToeic;
                        const passesAll = passesHeight && passesToeic;

                        return (
                          <tr key={candidate.id} className="hover:bg-zinc-50/50 transition-colors">
                            <td className="p-4">
                              <div className="font-semibold text-zinc-900">{candidate.name}</div>
                              <div className="text-[10px] text-zinc-400 uppercase mt-0.5 font-bold tracking-wider">{candidate.education}</div>
                              <div className="text-[10px] text-zinc-500 lowercase mt-0.5 truncate block max-w-[180px]">{candidate.email}</div>
                            </td>
                            <td className="p-4">
                              <div className="font-medium text-zinc-700">
                                <span className={passesHeight ? 'text-zinc-900 font-semibold' : 'text-rose-500 font-semibold'}>
                                  {candidate.height} cm
                                </span> 
                                <span className="text-zinc-400 font-normal"> / {candidate.weight} kg</span>
                              </div>
                              <span className="text-[10px] text-zinc-400 font-mono italic">Reg: {candidate.registrationDate}</span>
                            </td>
                            <td className="p-4">
                              <span className="font-mono text-zinc-700 font-bold">{bmiValue}</span>
                            </td>
                            <td className="p-4">
                              <div className={`font-mono font-black ${passesToeic ? 'text-emerald-600' : 'text-rose-500'}`}>
                                {candidate.toeicScore} pts
                              </div>
                              <span className="text-[9px] block text-zinc-400 uppercase tracking-widest font-black">
                                {candidate.toeicScore >= 700 ? 'Level A (Advanced)' : 'Level B (Inter)'}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              {candidate.status === 'Pending Screen' && (
                                <span className="inline-block px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 font-bold text-[10px] uppercase rounded-full">
                                  Awaiting Screen
                                </span>
                              )}
                              {candidate.status === 'Rejected' && (
                                <span className="inline-block px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[10px] uppercase rounded-full">
                                  Rejected Pre-Screen
                                </span>
                              )}
                            </td>
                            <td className="p-4 text-right">
                              <div className="inline-flex space-x-1.5">
                                <button
                                  onClick={() => handleRejectPreScreen(candidate.id)}
                                  className="p-1 px-2.5 text-[10px] bg-rose-50 text-rose-600 border border-rose-200 rounded-lg hover:bg-rose-100 transition-all font-semibold"
                                >
                                  Reject
                                </button>
                                <button
                                  onClick={() => handleApprovePreScreen(candidate.id)}
                                  className={`p-1 px-3 text-[10px] rounded-lg transition-all font-semibold flex items-center gap-1 ${
                                    passesAll 
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100' 
                                      : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200 border border-zinc-200/80'
                                  }`}
                                >
                                  <span>Pre-Approve</span>
                                  <ChevronRight size={10} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PHASE 2: ON-SITE DAY REGISTRATION & QUEUE MANAGEMENT */}
          {activeTab === 'on-site' && (
            <div className="space-y-6" id="view-phase-2">
              <div className="border-b border-zinc-100 pb-4">
                <h3 className="text-2xl font-black text-zinc-950 font-display">On-Site Eligibility Verification</h3>
                <p className="text-zinc-400 text-xs mt-1">
                  Arrived candidates must undergo physical re-measurement. Confirm their actual height and weight parameters to check them in, auto-allocate their Queue ID, and cluster them in batches of 5 candidates.
                </p>
              </div>

              {/* List of Pre-Approved candidates */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-zinc-400 uppercase tracking-widest">Awaiting Venue Check-In ({approvedPreScreen})</span>
                  <span className="text-[10px] text-[#E11B22] font-semibold">* Verification required to unlock Queue Assignment</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {candidates.filter(c => c.phase === 2 && c.status === 'Approved').length === 0 ? (
                    <div className="md:col-span-2 text-center p-12 bg-zinc-50 rounded-2xl border border-zinc-100 text-zinc-400 text-xs italic font-medium">
                      No pre-approved candidates are currently waiting. Go to online pre-screening to approve applicants.
                    </div>
                  ) : (
                    candidates.filter(c => c.phase === 2 && c.status === 'Approved').map((candidate) => {
                      const finalWeight = editWeights[candidate.id] !== undefined ? editWeights[candidate.id] : candidate.weight;
                      const finalHeight = editHeights[candidate.id] !== undefined ? editHeights[candidate.id] : candidate.height;
                      const liveBmi = calculateBmi(finalWeight, finalHeight);

                      return (
                        <div key={candidate.id} className="bg-white border border-zinc-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4">
                          <div>
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="text-sm font-bold text-zinc-900">{candidate.name}</h4>
                                <span className="text-[9px] text-[#E11B22]/80 bg-[#E11B22]/5 px-2 py-0.5 font-sans uppercase tracking-widest font-black rounded border border-[#E11B22]/10 inline-block mt-1">
                                  Online Pre-Approved
                                </span>
                              </div>
                              <span className="text-xs text-zinc-400 font-mono">TOEIC Score: <strong className="text-zinc-800">{candidate.toeicScore}</strong></span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-4 bg-zinc-50/50 p-3 rounded-xl border border-zinc-100 text-xs">
                              <div>
                                <span className="text-[10px] text-zinc-400 font-semibold block">Online Declared Height:</span>
                                <span className="font-semibold text-zinc-700">{candidate.height} cm</span>
                              </div>
                              <div>
                                <span className="text-[10px] text-zinc-400 font-semibold block">Online Declared Weight:</span>
                                <span className="font-semibold text-zinc-700">{candidate.weight} kg</span>
                              </div>
                            </div>
                          </div>

                          {/* Instant physical verification field form inputs */}
                          <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200/50 space-y-3">
                            <span className="text-[10px] font-bold text-zinc-700 uppercase block tracking-wider">Verified Physical Parameters</span>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[9px] text-zinc-400 font-bold uppercase mb-1">Actual Height(cm)</label>
                                <input
                                  type="number"
                                  placeholder={`${candidate.height} cm`}
                                  value={editHeights[candidate.id] || ''}
                                  onChange={(e) => setEditHeights({ 
                                    ...editHeights, 
                                    [candidate.id]: parseFloat(e.target.value) || 0 
                                  })}
                                  className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs text-center font-bold text-zinc-800"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] text-zinc-400 font-bold uppercase mb-1">Actual Weight(kg)</label>
                                <input
                                  type="number"
                                  placeholder={`${candidate.weight} kg`}
                                  value={editWeights[candidate.id] || ''}
                                  onChange={(e) => setEditWeights({ 
                                    ...editWeights, 
                                    [candidate.id]: parseFloat(e.target.value) || 0 
                                  })}
                                  className="w-full bg-white border border-zinc-200 rounded-lg px-2.5 py-1.5 text-xs text-center font-bold text-zinc-800"
                                />
                              </div>
                            </div>

                            <div className="flex justify-between items-center text-[10px] pt-1">
                              <span className="text-zinc-500 font-medium">Re-computed BMI:</span>
                              <span className="font-bold text-zinc-800 font-mono bg-zinc-100 px-1.5 rounded">{liveBmi}</span>
                            </div>
                          </div>

                          <button
                            onClick={() => handleCheckInAndGenerateQueue(candidate.id)}
                            className="w-full py-3 bg-[#E11B22] text-white font-bold text-xs rounded-xl shadow-lg hover:bg-[#990000] shadow-red-500/10 transition-all flex items-center justify-center gap-1.5"
                          >
                            <UserCheck size={14} />
                            Check-In & Generate Queue ID
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Already checked-in list code info bar */}
              {candidates.filter(c => c.status === 'Checked In' && c.queueId).length > 0 && (
                <div className="pt-6 border-t border-zinc-100">
                  <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-3">Checked In & Queue Group Allocated Today</h4>
                  
                  <div className="bg-zinc-50 rounded-2xl border border-zinc-100 p-4">
                    <div className="flex flex-wrap gap-2">
                      {candidates.filter(c => c.status === 'Checked In' && c.queueId).map(c => (
                        <span key={c.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-zinc-200 rounded-xl text-xs font-semibold text-zinc-800 shadow-xs">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                          <strong className="text-[#E11B22] font-mono">{c.queueId}</strong>
                          <span>{c.name}</span>
                          <span className="text-[10px] text-zinc-400 italic bg-zinc-100 px-1.5 py-0.2 rounded font-medium">{c.queueGroup}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* PHASE 3: ASSESSMENT CENTER (3 ACTIVITIES ELIMINATION) */}
          {activeTab === 'assessment' && (
            <div className="space-y-6" id="view-phase-3">
              <div className="border-b border-zinc-100 pb-4">
                <h3 className="text-2xl font-black text-zinc-950 font-display">Assessment Center - Tri-Evaluations Board</h3>
                <p className="text-zinc-400 text-xs mt-1">
                  Evaluate candidates organized by their Assigned Queue groups (groups of 5). Failure across ANY of the three criteria triggers instant elimination. Candidates who pass all three advance to the Finalist selection stage instantly.
                </p>
              </div>

              {/* Assessment checklist matrix clustered by QueueGroups */}
              <div className="space-y-8">
                {(() => {
                  const assessmentCandidates = candidates.filter(c => (c.phase === 3 || c.status === 'Eliminated') && c.queueId);
                  
                  if (assessmentCandidates.length === 0) {
                    return (
                      <div className="text-center p-12 bg-zinc-50 rounded-2xl border border-zinc-100 text-zinc-400 text-xs italic font-medium">
                        No checked-in groups available for assessment. Go to Phase 2: On-Site Day and complete parameter verifications to generate queue allocations.
                      </div>
                    );
                  }

                  // Group candidates by calculated category queueGroup
                  const grouped: Record<string, Candidate[]> = {};
                  assessmentCandidates.forEach(c => {
                    const grp = c.queueGroup || 'Unspecified Batch';
                    if (!grouped[grp]) grouped[grp] = [];
                    grouped[grp].push(c);
                  });

                  return Object.keys(grouped).sort().map(groupName => {
                    const groupMembers = grouped[groupName];

                    return (
                      <div key={groupName} className="bg-zinc-50 border border-zinc-200/50 rounded-2xl p-6 space-y-4 shadow-xs">
                        <div className="flex justify-between items-center bg-[#222222] text-white -mx-6 -mt-6 p-4 rounded-t-2xl px-6">
                          <div className="flex items-center space-x-2">
                            <Layers size={16} className="text-[#E11B22]" />
                            <h4 className="text-sm font-extrabold tracking-wider font-display uppercase">{groupName} Workspace</h4>
                          </div>
                          <span className="text-[10px] text-zinc-400 font-mono uppercase">{groupMembers.length} Active Candidates</span>
                        </div>

                        {/* Candidate list evaluation checklist columns */}
                        <div className="divide-y divide-zinc-200 space-y-4">
                          {groupMembers.map((candidate) => {
                            const isEliminated = candidate.status === 'Eliminated';
                            const hasPassedEverything = 
                              candidate.assessments.grooming === 'Pass' && 
                              candidate.assessments.communication === 'Pass' && 
                              candidate.assessments.attitude === 'Pass';

                            return (
                              <div key={candidate.id} className={`pt-4 first:pt-0 grid grid-cols-1 md:grid-cols-12 gap-4 items-center ${isEliminated ? 'opacity-65' : ''}`}>
                                
                                {/* Candidate Badge Summary */}
                                <div className="md:col-span-3">
                                  <div className="flex items-center space-x-1">
                                    <span className="font-mono text-zinc-800 font-extrabold bg-zinc-200/80 text-[10px] px-2 py-0.5 rounded border border-zinc-300">
                                      {candidate.queueId}
                                    </span>
                                    <span className="text-xs font-bold text-zinc-900 truncate block max-w-[130px]">{candidate.name}</span>
                                  </div>
                                  <div className="text-[10px] text-zinc-400 mt-1 font-semibold flex items-center gap-1.5">
                                    {candidate.gender} • TOEIC: {candidate.toeicScore}
                                  </div>

                                  {/* Dynamic Status Display badge */}
                                  <div className="mt-2">
                                    {isEliminated ? (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-50 border border-rose-200 text-rose-700 font-bold text-[9px] uppercase rounded">
                                        <X size={10} /> Eliminated
                                      </span>
                                    ) : hasPassedEverything ? (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[9px] uppercase rounded">
                                        <Check size={10} /> Passed All
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 border border-amber-200 text-amber-700 font-bold text-[9px] uppercase rounded">
                                        In Progress
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Checklist 1: Grooming check */}
                                <div className="bg-white border border-zinc-100 p-3 rounded-xl md:col-span-3">
                                  <div className="flex justify-between items-center mb-1.5">
                                    <span className="text-[10px] text-zinc-400 font-bold uppercase">1. Grooming & Skin</span>
                                    {candidate.assessments.grooming === 'Pending' && <span className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-pulse"></span>}
                                  </div>
                                  
                                  <div className="grid grid-cols-2 gap-2">
                                    <button
                                      disabled={isEliminated}
                                      onClick={() => handleToggleAssessment(candidate.id, 'grooming', 'Pass')}
                                      className={`py-1 rounded-lg text-[10px] font-bold border transition-all ${
                                        candidate.assessments.grooming === 'Pass'
                                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                                          : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-400'
                                      }`}
                                    >
                                      Pass Check
                                    </button>
                                    <button
                                      disabled={isEliminated}
                                      onClick={() => handleToggleAssessment(candidate.id, 'grooming', 'Fail')}
                                      className={`py-1 rounded-lg text-[10px] font-bold border transition-all ${
                                        candidate.assessments.grooming === 'Fail'
                                          ? 'bg-rose-50 border-rose-300 text-rose-700'
                                          : 'bg-zinc-50 border-zinc-200 hover:bg-rose-50 hover:text-rose-400 text-zinc-400'
                                      }`}
                                    >
                                      Fail/Bar
                                    </button>
                                  </div>
                                </div>

                                {/* Checklist 2: Communication and catwalk */}
                                <div className="bg-white border border-zinc-100 p-3 rounded-xl md:col-span-3">
                                  <div className="flex justify-between items-center mb-1.5">
                                    <span className="text-[10px] text-zinc-400 font-bold uppercase">2. Catwalk & English</span>
                                    {candidate.assessments.communication === 'Pending' && <span className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-pulse"></span>}
                                  </div>

                                  <div className="grid grid-cols-2 gap-2">
                                    <button
                                      disabled={isEliminated}
                                      onClick={() => handleToggleAssessment(candidate.id, 'communication', 'Pass')}
                                      className={`py-1 rounded-lg text-[10px] font-bold border transition-all ${
                                        candidate.assessments.communication === 'Pass'
                                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                                          : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-400'
                                      }`}
                                    >
                                      Pass Test
                                    </button>
                                    <button
                                      disabled={isEliminated}
                                      onClick={() => handleToggleAssessment(candidate.id, 'communication', 'Fail')}
                                      className={`py-1 rounded-lg text-[10px] font-bold border transition-all ${
                                        candidate.assessments.communication === 'Fail'
                                          ? 'bg-rose-50 border-rose-300 text-rose-700'
                                          : 'bg-zinc-50 border-zinc-200 hover:bg-rose-50 hover:text-rose-400 text-zinc-400'
                                      }`}
                                    >
                                      Fail/Bar
                                    </button>
                                  </div>
                                </div>

                                {/* Checklist 3: Attitude & group dynamics */}
                                <div className="bg-white border border-zinc-100 p-3 rounded-xl md:col-span-3">
                                  <div className="flex justify-between items-center mb-1.5">
                                    <span className="text-[10px] text-zinc-400 font-bold uppercase">3. Attitude & Dynamics</span>
                                    {candidate.assessments.attitude === 'Pending' && <span className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-pulse"></span>}
                                  </div>

                                  <div className="grid grid-cols-2 gap-2">
                                    <button
                                      disabled={isEliminated}
                                      onClick={() => handleToggleAssessment(candidate.id, 'attitude', 'Pass')}
                                      className={`py-1 rounded-lg text-[10px] font-bold border transition-all ${
                                        candidate.assessments.attitude === 'Pass'
                                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                                          : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-400'
                                      }`}
                                    >
                                      Pass Dynamics
                                    </button>
                                    <button
                                      disabled={isEliminated}
                                      onClick={() => handleToggleAssessment(candidate.id, 'attitude', 'Fail')}
                                      className={`py-1 rounded-lg text-[10px] font-bold border transition-all ${
                                        candidate.assessments.attitude === 'Fail'
                                          ? 'bg-rose-50 border-rose-300 text-rose-700'
                                          : 'bg-zinc-50 border-zinc-200 hover:bg-rose-50 hover:text-rose-400 text-zinc-400'
                                      }`}
                                    >
                                      Fail/Bar
                                    </button>
                                  </div>
                                </div>

                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}

          {/* PHASE 4: FINAL SUMMARY SHORTLIST DASHBOARD */}
          {activeTab === 'finalists' && (
            <div className="space-y-6" id="view-phase-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 pb-4">
                <div>
                  <h3 className="text-2xl font-black text-zinc-950 font-display">Celebratory Shortlisted Finalists</h3>
                  <p className="text-zinc-400 text-xs mt-1">
                    The elite candidates who successfully passed physical stats measurement, grooming checks and dynamic speaking assessments. Ready to be exported for final interview slots.
                  </p>
                </div>
                <div>
                  <button
                    onClick={handleExportCSV}
                    id="recruiter-export-csv-btn"
                    className="px-4 py-2 bg-zinc-900 border border-zinc-800 text-white rounded-xl text-xs font-bold hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Download size={14} />
                    Export Shortlist to CSV
                  </button>
                </div>
              </div>

              {/* Celebration List container */}
              <div className="space-y-4">
                {candidates.filter(c => c.status === 'Shortlisted').length === 0 ? (
                  <div className="text-center p-12 bg-zinc-50 rounded-2xl border border-zinc-100 text-zinc-400 text-xs italic font-medium">
                    No candidates has successfully passed all three assessment check criteria yet. Evaluate candidates in the Assessment tab to promote them here.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {candidates.filter(c => c.status === 'Shortlisted').map((candidate) => {
                      const verBmi = calculateBmi(candidate.actualWeight || candidate.weight, candidate.actualHeight || candidate.height);

                      return (
                        <div key={candidate.id} className="relative overflow-hidden bg-white hover:bg-zinc-50/20 rounded-2xl border-2 border-emerald-100 hover:border-[#E11B22]/30 p-5 shadow-sm transition-all flex flex-col md:flex-row justify-between md:items-center gap-4">
                          
                          {/* Left absolute star indicator */}
                          <div className="absolute top-0 right-0 p-1.5 bg-emerald-500 text-white rounded-bl-xl shadow-xs select-none">
                            <Sparkles size={12} className="animate-pulse" />
                          </div>

                          <div className="flex gap-4 items-center">
                            <div className="w-12 h-12 rounded-full bg-[#E11B22]/10 flex items-center justify-center font-mono font-black text-[#E11B22] border border-[#E11B22]/20 shadow-xs shrink-0 text-sm">
                              {candidate.queueId}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-bold text-zinc-900">{candidate.name}</h4>
                                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[9px] uppercase tracking-wider font-extrabold rounded border border-emerald-200">
                                  Top Finalist
                                </span>
                              </div>
                              
                              <p className="text-[10px] text-zinc-400 tracking-wide mt-0.5 lowercase font-mono">
                                {candidate.email} • {candidate.gender}
                              </p>

                              <p className="text-[10px] text-zinc-500 font-medium mt-1">
                                Verified Physical Metrics: <strong className="text-zinc-800 font-mono">{candidate.actualHeight || candidate.height}cm</strong> @ <strong className="text-zinc-800 font-mono">{candidate.actualWeight || candidate.weight}kg</strong> (BMI: {verBmi})
                              </p>
                            </div>
                          </div>

                          {/* Stat items */}
                          <div className="grid grid-cols-2 md:grid-cols-2 gap-4 text-xs font-medium text-zinc-700 bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                            <div>
                              <span className="text-[9px] text-zinc-400 font-bold uppercase block tracking-wider">TOEIC Exam Score</span>
                              <span className="text-sm text-emerald-600 font-black font-mono">{candidate.toeicScore} / 990</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-zinc-400 font-bold uppercase block tracking-wider">Assigned Group</span>
                              <span className="text-xs text-zinc-800 font-bold tracking-tight">{candidate.queueGroup}</span>
                            </div>
                          </div>

                          {/* Action Button */}
                          <button
                            onClick={() => handleScheduleInterview(candidate.name, candidate.queueId || '')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 px-5 rounded-xl transition-all shadow-md shadow-emerald-500/10 flex items-center justify-center gap-2"
                          >
                            <Calendar size={13} />
                            Schedule Final Interview
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
