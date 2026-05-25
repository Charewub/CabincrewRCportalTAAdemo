export interface CandidateAssessments {
  grooming: 'Pass' | 'Fail' | 'Pending';
  communication: 'Pass' | 'Fail' | 'Pending';
  attitude: 'Pass' | 'Fail' | 'Pending';
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  gender: 'Male' | 'Female' | 'Other';
  education: 'High School / Diploma' | "Bachelor's Degree" | "Master's Degree" | "Doctorate";
  height: number; // in cm
  weight: number; // in kg
  toeicScore: number;
  resumeName: string;
  registrationDate: string;
  
  // Phase management
  phase: 1 | 2 | 3 | 4; // Phase 1 to 4
  status: 'Pending Screen' | 'Rejected' | 'Approved' | 'Checked In' | 'Eliminated' | 'Shortlisted';
  
  // Phase 2: On-Site data
  actualHeight: number | null;
  actualWeight: number | null;
  queueId: string | null;
  queueGroup: string | null;
  
  // Phase 3: Evaluation checklists
  assessments: CandidateAssessments;
}

export type Role = 'applicant' | 'recruiter';
export type RecruiterTab = 'pre-screening' | 'on-site' | 'assessment' | 'finalists';
