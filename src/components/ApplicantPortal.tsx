import React, { useState } from 'react';
import { Upload, CheckCircle2, ChevronRight, Plane, HelpCircle, Weight, Award, Ruler, User } from 'lucide-react';
import { Candidate } from '../types';

interface ApplicantPortalProps {
  onRegister: (newCandidate: {
    name: string;
    email: string;
    gender: 'Male' | 'Female' | 'Other';
    education: "High School / Diploma" | "Bachelor's Degree" | "Master's Degree" | "Doctorate";
    height: number;
    weight: number;
    toeicScore: number;
    resumeName: string;
  }) => void;
}

export default function ApplicantPortal({ onRegister }: ApplicantPortalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    gender: 'Female' as 'Male' | 'Female' | 'Other',
    education: "Bachelor's Degree" as "High School / Diploma" | "Bachelor's Degree" | "Master's Degree" | "Doctorate",
    height: 165,
    weight: 52,
    toeicScore: 750,
  });

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [registeredCandidate, setRegisteredCandidate] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Calculate real-time BMI
  const heightInMeters = formData.height / 100;
  const bmiValue = heightInMeters > 0 ? (formData.weight / (heightInMeters * heightInMeters)).toFixed(1) : '0';

  const getBmiStatus = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-amber-500' };
    if (bmi >= 18.5 && bmi < 24.9) return { label: 'Ideal (Normal Weight)', color: 'text-emerald-500 font-bold' };
    if (bmi >= 24.9 && bmi < 29.9) return { label: 'Overweight', color: 'text-orange-500' };
    return { label: 'Obese', color: 'text-rose-500 font-bold' };
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setResumeFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setResumeFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.name.trim()) {
      setErrorMsg('Please enter your full name as shown on your passport.');
      return;
    }
    if (!formData.email.trim()) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (formData.toeicScore < 10 || formData.toeicScore > 990) {
      setErrorMsg('TOEIC Score must be between 10 and 990.');
      return;
    }
    if (formData.height < 100 || formData.height > 250) {
      setErrorMsg('Please enter a valid height.');
      return;
    }
    if (formData.weight < 30 || formData.weight > 200) {
      setErrorMsg('Please enter a valid weight.');
      return;
    }

    const resumeName = resumeFile ? resumeFile.name : 'Simulated_Resume.pdf';

    onRegister({
      ...formData,
      resumeName,
    });

    // Show beautiful local success confirmation
    setRegisteredCandidate({
      name: formData.name,
      email: formData.email,
      gender: formData.gender,
      height: formData.height,
      weight: formData.weight,
      toeicScore: formData.toeicScore,
      education: formData.education,
      resumeName,
      bmi: parseFloat(bmiValue),
    });
  };

  const registerAnother = () => {
    setRegisteredCandidate(null);
    setFormData({
      name: '',
      email: '',
      gender: 'Female',
      education: "Bachelor's Degree",
      height: 165,
      weight: 52,
      toeicScore: 750,
    });
    setResumeFile(null);
  };

  if (registeredCandidate) {
    return (
      <div className="max-w-xl mx-auto my-12" id="applicant-success-view">
        <div className="bg-white rounded-3xl shadow-2xl border border-zinc-100 overflow-hidden transform transition-all duration-500 hover:shadow-red-100/40 hover:shadow-3xl">
          {/* Header Banner */}
          <div className="bg-[#E11B22] px-6 py-10 text-center relative overflow-hidden text-white">
            {/* Background plane pattern */}
            <div className="absolute top-0 right-0 opacity-10 transform translate-x-12 -translate-y-12">
              <Plane size={240} className="transform rotate-45" />
            </div>
            
            <div className="inline-flex items-center justify-center bg-white/20 p-3 rounded-full mb-4 animate-bounce">
              <CheckCircle2 size={40} className="text-white" />
            </div>
            <h2 className="text-3xl font-extrabold font-display leading-tight mb-2">Application Received!</h2>
            <p className="text-red-100 text-sm max-w-md mx-auto">
              Your details are successfully logged in our central recruitment node. Welcome to AirAsia!
            </p>
          </div>

          <div className="p-8 space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider border-b border-zinc-100 pb-2">
                Candidate Profile Summary
              </h3>
              
              <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
                <div>
                  <span className="text-zinc-500 block text-xs">Full Name</span>
                  <span className="text-zinc-900 font-semibold">{registeredCandidate.name}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-xs">Email Address</span>
                  <span className="text-zinc-900 font-semibold truncate block">{registeredCandidate.email}</span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-xs">Gender / Height / Weight</span>
                  <span className="text-zinc-900 font-semibold">
                    {registeredCandidate.gender} • {registeredCandidate.height}cm • {registeredCandidate.weight}kg
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-xs">TOEIC Assessment Score</span>
                  <span className="text-[#E11B22] font-mono font-bold text-base flex items-center gap-1">
                    <Award size={14} className="inline" /> {registeredCandidate.toeicScore} / 990
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-xs">Calculated BMI</span>
                  <span className="text-zinc-950 font-mono font-bold">
                    {registeredCandidate.bmi} <span className="text-xs font-normal">({getBmiStatus(registeredCandidate.bmi).label})</span>
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-xs">Resume Attachment</span>
                  <span className="text-zinc-600 font-mono text-xs truncate max-w-[150px] inline-block font-medium">
                    📄 {registeredCandidate.resumeName}
                  </span>
                </div>
              </div>
            </div>

            {/* Steps Infographic */}
            <div className="bg-zinc-50 p-5 rounded-2xl border border-zinc-100/80">
              <h4 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                <span className="w-1.5 h-3 bg-[#E11B22] block rounded-sm"></span> On-Site Interview Day Checklist
              </h4>
              <ul className="space-y-3.5 text-xs text-zinc-600">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-zinc-200 text-zinc-700 text-[10px] font-bold flex items-center justify-center shrink-0">1</span>
                  <span><strong>Wait for Pre-Screening:</strong> Our recruitment managers will evaluate your TOEIC & Height requirements.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-zinc-200 text-zinc-700 text-[10px] font-bold flex items-center justify-center shrink-0">2</span>
                  <span><strong>Attend Venue:</strong> Upon approval, show up for physical eligibility screening (Height & Weight verification).</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-zinc-200 text-zinc-700 text-[10px] font-bold flex items-center justify-center shrink-0">3</span>
                  <span><strong>Assessment Center:</strong> Go through physical catwalk tests, grooming inspection, and group activities to secure the offer.</span>
                </li>
              </ul>
            </div>

            <div className="flex gap-4">
              <button
                id="register-another-applicant"
                onClick={registerAnother}
                className="w-full bg-zinc-100 text-zinc-800 py-3.5 px-6 rounded-xl text-sm font-semibold hover:bg-zinc-200 transition-colors"
              >
                Register Another Candidate
              </button>
              <button
                onClick={() => {
                  // Simply simulate roleswitch
                  const btn = document.getElementById('toggle-recruiter-role');
                  if (btn) btn.click();
                }}
                className="w-full bg-[#222222] text-white py-3.5 px-6 rounded-xl text-sm font-semibold hover:bg-zinc-800 transition-all flex items-center justify-center gap-2"
              >
                <span>Go to Recruiter Hub</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto my-8 px-4" id="candidate-portal-form">
      {/* Decorative Title Card */}
      <div className="bg-gradient-to-r from-[#990000] to-[#E11B22] p-8 rounded-3xl shadow-xl text-white mb-8 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-15 transform translate-x-20 translate-y-12 shrink-0">
          <Plane size={240} className="transform rotate-12" />
        </div>
        <div className="relative z-10 max-w-lg">
          <span className="bg-white/10 text-white border border-white/20 text-[10px] font-mono tracking-widest uppercase px-2.5 py-1 rounded-full inline-block mb-3.5 font-semibold">
            Flight Attendant Intake 2026
          </span>
          <h1 className="text-4xl font-extrabold font-display leading-tight mb-2">
            Cabin Crew Registration
          </h1>
          <p className="text-red-100 text-sm leading-relaxed">
            Welcome to the AirAsia Cabin Crew family. Start your journey with the World's Best Low-Cost Airline by registering your details below.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl border border-zinc-100 p-8 space-y-8">
        <div className="flex justify-between items-center border-b border-zinc-100 pb-4">
          <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
            <User className="text-[#E11B22]" size={20} />
            Candidate Registration Intake
          </h2>
          <span className="text-xs text-zinc-400 font-mono">STEP 1 of 4</span>
        </div>

        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-rose-600 rounded-full animate-ping"></span>
            {errorMsg}
          </div>
        )}

        {/* Section 1: Personal Details */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <span>01</span> Personal Details
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-2">Full Name (As in Passport / ID)</label>
              <input
                type="text"
                required
                id="applicant-input-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Siti Aminah"
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E11B22]/20 focus:border-[#E11B22] text-zinc-800 transition-all font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-2">Email Address</label>
              <input
                type="email"
                required
                id="applicant-input-email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. siti@gmail.com"
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E11B22]/20 focus:border-[#E11B22] text-zinc-800 transition-all font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-2">Gender Identification</label>
              <div className="grid grid-cols-3 gap-3">
                {['Female', 'Male', 'Other'].map((genderOption) => (
                  <button
                    key={genderOption}
                    type="button"
                    onClick={() => setFormData({ ...formData, gender: genderOption as any })}
                    className={`py-3 text-sm rounded-xl font-semibold border transition-all ${
                      formData.gender === genderOption
                        ? 'bg-[#E11B22] text-white border-transparent shadow-md'
                        : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200'
                    }`}
                  >
                    {genderOption}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-2">Highest Completed Education</label>
              <select
                id="applicant-input-education"
                value={formData.education}
                onChange={(e) => setFormData({ ...formData, education: e.target.value as any })}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E11B22]/20 focus:border-[#E11B22] text-zinc-800 transition-all font-semibold"
              >
                <option value="High School / Diploma">High School / Diploma</option>
                <option value="Bachelor's Degree">Bachelor's Degree</option>
                <option value="Master's Degree">Master's Degree</option>
                <option value="Doctorate">Doctorate</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Metrics */}
        <div className="space-y-4 pt-4 border-t border-zinc-100">
          <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <span>02</span> Cabincrew Physical Metrics & English Test
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Height slider */}
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200/60">
              <span className="text-xs font-semibold text-zinc-600 mb-2 flex justify-between items-center">
                <span>Height</span>
                <span className="text-sm font-mono font-bold text-[#E11B22]">{formData.height} cm</span>
              </span>
              <div className="flex items-center space-x-3 mt-2">
                <Ruler size={16} className="text-zinc-400" />
                <input
                  type="range"
                  min="150"
                  max="210"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: parseInt(e.target.value) })}
                  className="w-full accent-[#E11B22]"
                />
              </div>
              <span className="text-[10px] text-zinc-400 block mt-2">Required min: Female 157cm, Male 170cm</span>
            </div>

            {/* Weight slider */}
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200/60">
              <span className="text-xs font-semibold text-zinc-600 mb-2 flex justify-between items-center">
                <span>Weight</span>
                <span className="text-sm font-mono font-bold text-zinc-800">{formData.weight} kg</span>
              </span>
              <div className="flex items-center space-x-3 mt-2">
                <Weight size={16} className="text-zinc-400" />
                <input
                  type="range"
                  min="40"
                  max="120"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: parseInt(e.target.value) })}
                  className="w-full accent-zinc-700"
                />
              </div>
              <span className="text-[10px] text-zinc-400 block mt-2">
                Real-time BMI: <span className="font-semibold text-zinc-700">{bmiValue}</span> ({getBmiStatus(parseFloat(bmiValue)).label})
              </span>
            </div>

            {/* TOEIC Score assessment code */}
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-200/60">
              <span className="text-xs font-semibold text-zinc-600 mb-2 flex justify-between items-center">
                <span>TOEIC Score</span>
                <span className="text-sm font-mono font-bold text-zinc-800">{formData.toeicScore} / 990</span>
              </span>
              <div className="flex items-center space-x-3 mt-2">
                <Award size={16} className="text-zinc-400" />
                <input
                  type="number"
                  min="10"
                  max="990"
                  value={formData.toeicScore}
                  onChange={(e) => setFormData({ ...formData, toeicScore: parseInt(e.target.value) || 0 })}
                  className="w-full bg-white border border-zinc-300 rounded-lg px-2 py-1 text-sm font-semibold max-w-[80px] text-center focus:outline-none focus:ring-1 focus:ring-[#E11B22]"
                />
                <input
                  type="range"
                  min="10"
                  max="990"
                  step="5"
                  value={formData.toeicScore}
                  onChange={(e) => setFormData({ ...formData, toeicScore: parseInt(e.target.value) })}
                  className="w-full accent-zinc-700"
                />
              </div>
              <span className="text-[10px] text-zinc-400 block mt-2">AirAsia standard threshold code: 650+</span>
            </div>
          </div>
        </div>

        {/* Section 3: File Attachment */}
        <div className="space-y-4 pt-4 border-t border-zinc-100">
          <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <span>03</span> Resume Pitch Deck (PDF File)
          </h3>

          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer relative ${
              dragActive 
                ? 'border-[#E11B22] bg-[#E11B22]/5 animate-pulse' 
                : resumeFile
                ? 'border-emerald-200 bg-emerald-50/20'
                : 'border-zinc-200 hover:border-zinc-300 bg-zinc-50/50 hover:bg-zinc-50'
            }`}
          >
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              id="applicant-file-input"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className={`p-3 rounded-full ${resumeFile ? 'bg-emerald-100 text-emerald-600' : 'bg-red-50 text-[#E11B22]'}`}>
                <Upload size={24} />
              </div>
              {resumeFile ? (
                <div>
                  <p className="text-sm font-semibold text-zinc-800">Uploaded {resumeFile.name}</p>
                  <p className="text-xs text-zinc-500">{(resumeFile.size / 1024 / 1024).toFixed(2)} MB • Ready to submit</p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-zinc-800">Drag & Drop Resume, or click to choose from system</p>
                  <p className="text-xs text-zinc-400 mt-1">Accepts PDF format (Max 10MB)</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-6 border-t border-zinc-100">
          <button
            type="submit"
            id="applicant-submit-btn"
            className="w-full bg-[#E11B22] text-white font-semibold py-4 px-8 rounded-xl text-sm transition-all hover:bg-[#990000] focus:ring-4 focus:ring-red-100 shadow-lg shadow-red-600/10 flex items-center justify-center gap-2"
          >
            <Plane size={16} className="transform rotate-45" />
            <span>Complete Registration and Wait for Invitation</span>
          </button>
        </div>
      </form>
    </div>
  );
}
