import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';
const AUTH_BASE = 'http://localhost:8080/api/v1/auth';

export const api = {
  // Authentication methods connecting to Spring Boot backend DB
  login: async (email, password) => {
    const res = await axios.post(`${AUTH_BASE}/login`, { email, password });
    if (res.data && res.data.token) {
      localStorage.setItem('authToken', res.data.token);
      localStorage.setItem('userEmail', res.data.email);
    }
    return res.data;
  },

  register: async (email, password, fullName) => {
    const res = await axios.post(`${AUTH_BASE}/register`, {
      email,
      password,
      fullName: fullName || email.split('@')[0],
      role: 'CANDIDATE'
    });
    if (res.data && res.data.token) {
      localStorage.setItem('authToken', res.data.token);
      localStorage.setItem('userEmail', res.data.email);
    }
    return res.data;
  },

  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userEmail');
  },

  // Module 1: Upload & Store (Extracts text, visual formatting, fonts, sizes, colors)
  uploadResume: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axios.post(`${API_BASE}/resumes/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  // Get stored resumes from DB
  getResumes: async () => {
    const res = await axios.get(`${API_BASE}/resumes`);
    return res.data;
  },

  // Get latest uploaded resume from DB
  getLatestResume: async () => {
    const res = await axios.get(`${API_BASE}/resumes/latest`);
    return res.data;
  },

  // Module 2: General Intelligence & Bullet Improvement (Without JD)
  improveResume: async (claims) => {
    const res = await axios.post(`${API_BASE}/resumes/improve`, { claims });
    return res.data;
  },

  // Module 3 & 4: JD Parsing & ML Role Classification
  parseJob: async (jobTitle, description) => {
    const res = await axios.post(`${API_BASE}/jobs/parse`, { job_title: jobTitle, description });
    return res.data;
  },
  
  classifyRole: async (claims) => {
    const res = await axios.post(`${API_BASE}/classify_role`, { claims });
    return res.data;
  },

  // Evaluate Match (Under the hood for optimization context)
  evaluateMatch: async (claims, skills, requirements) => {
    const res = await axios.post(`${API_BASE}/matches/evaluate`, {
      candidate_claims: claims,
      candidate_skills: skills,
      requirements,
      mode: 'HYBRID'
    });
    return res.data;
  },

  // Module 3: Optimization with user permission & history persistence
  optimizeResume: async (claims, matchResults, jobTitle, jobDescription, resumeId) => {
    const res = await axios.post(`${API_BASE}/resumes/optimize`, {
      candidate_claims: claims,
      match_results: matchResults,
      job_title: jobTitle,
      job_description: jobDescription,
      resume_id: resumeId
    });
    return res.data;
  },

  // Get stored optimizations from DB
  getOptimizations: async () => {
    const res = await axios.get(`${API_BASE}/optimizations`);
    return res.data;
  },

  deleteOptimization: async (optId) => {
    const res = await axios.delete(`${API_BASE}/optimizations/${optId}`);
    return res.data;
  },

  // MySQL Dashboard Data APIs
  getDashboardStats: async () => {
    const res = await axios.get(`${API_BASE}/dashboard/stats`);
    return res.data;
  },

  updateDashboardStats: async (updates) => {
    const res = await axios.post(`${API_BASE}/dashboard/stats`, updates);
    return res.data;
  },

  resetDashboard: async () => {
    const res = await axios.post(`${API_BASE}/dashboard/reset`);
    return res.data;
  },
};
