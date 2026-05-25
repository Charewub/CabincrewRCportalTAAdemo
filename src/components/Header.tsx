import React from 'react';
import { Shield, User, Landmark, HelpCircle, HardDrive } from 'lucide-react';
import { Role } from '../types';

interface HeaderProps {
  currentRole: Role;
  setRole: (role: Role) => void;
}

export default function Header({ currentRole, setRole }: HeaderProps) {
  return (
    <header className="bg-[#222222] text-white border-b border-zinc-800 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-18">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-4">
            <div className="bg-white p-2 rounded-lg flex items-center justify-center">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/AirAsia_New_Logo.svg/330px-AirAsia_New_Logo.svg.png" 
                alt="AirAsia Logo" 
                className="h-8 object-contain"
                id="airasia-header-logo"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-wider font-display text-white block uppercase">
                AirAsia
              </span>
              <span className="text-[10px] text-zinc-400 tracking-widest font-mono block uppercase">
                Cabin Crew Careers
              </span>
            </div>
          </div>

          {/* Role Toggle Switch & User Profile */}
          <div className="flex items-center space-x-6">
            {/* Elegant Segmented Switch */}
            <div className="bg-zinc-900 p-1 rounded-xl flex items-center space-x-1 border border-zinc-800">
              <button
                id="toggle-applicant-role"
                onClick={() => setRole('applicant')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 flex items-center space-x-2 ${
                  currentRole === 'applicant'
                    ? 'bg-[#E11B22] text-white shadow-lg'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <User size={14} />
                <span>Applicant Registration</span>
              </button>
              <button
                id="toggle-recruiter-role"
                onClick={() => setRole('recruiter')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 flex items-center space-x-2 ${
                  currentRole === 'recruiter'
                    ? 'bg-[#E11B22] text-white shadow-lg'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <Shield size={14} />
                <span>Recruiter Control Hub</span>
              </button>
            </div>

            {/* Simulated Logged-in Recruiter details */}
            <div className="hidden lg:flex items-center space-x-3 border-l border-zinc-800 pl-6">
              <div className="text-right">
                <span className="text-xs text-white block font-medium">Recruiter Account</span>
                <span className="text-[10px] text-zinc-400 block font-mono">guntrakonj@airasia.com</span>
              </div>
              <div className="w-9 h-9 rounded-full bg-[#E11B22]/10 border border-[#E11B22]/40 flex items-center justify-center text-xs font-bold text-[#E11B22]">
                HR
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
