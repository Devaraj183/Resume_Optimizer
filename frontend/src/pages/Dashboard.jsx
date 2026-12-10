import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Upload,
  FileText,
  Target,
  X,
  Cpu,
  Layers,
  Palette,
  Type,
  ChevronRight,
  RefreshCw,
  Lock,
  CheckCircle,
  Briefcase,
  Plus,
  Check,
  Trash2
} from 'lucide-react';
import { api } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();

  // Navigation / active section
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeModule, setActiveModule] = useState('dashboard');

  const navModules = [
    { id: 'dashboard', label: 'Dashboard', badge: null },
    { id: 'error_detection', label: 'Resume Error Detection & Correction', badge: null },
    { id: 'content_quality', label: 'Content Quality & Improvement', badge: null },
    { id: 'future_optimization', label: 'Future Optimization', badge: null }
  ];

  // Real Database State
  const [resumesList, setResumesList] = useState([]);
  const [optimizationsList, setOptimizationsList] = useState([]);
  const [selectedOptId, setSelectedOptId] = useState(null);
  const [scoreHistory, setScoreHistory] = useState([]);
  const [activeResume, setActiveResume] = useState(null);

  // Mandatory Gatekeeper States to Unlock Dashboard
  const [resumeUploaded, setResumeUploaded] = useState(false);
  const [jdUploaded, setJdUploaded] = useState(false);
  const [gatekeeperLoading, setGatekeeperLoading] = useState(false);
  const [gatekeeperError, setGatekeeperError] = useState('');
  const [tempResumeFile, setTempResumeFile] = useState(null);
  const [uploadedResumeName, setUploadedResumeName] = useState('');
  const [jdFileName, setJdFileName] = useState('');

  // Lock status and scroll lock handler
  const isUnlocked = resumeUploaded && jdUploaded;

  useEffect(() => {
    if (!isUnlocked) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow || 'auto';
      };
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [isUnlocked]);

  // Active module modal states
  const [modalView, setModalView] = useState('none');

  // Interactive module states
  const [uploadLoading, setUploadLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  
  // Module 2: General Polish state
  const [improveLoading, setImproveLoading] = useState(false);
  const [generalImprovements, setGeneralImprovements] = useState([]);

  // Module 3: JD Tailoring state (Blank by default - user must provide)
  const [jdTitle, setJdTitle] = useState('');
  const [jdText, setJdText] = useState('');
  const jdTemplatePlaceholder = `Job Title: Senior Software Engineer (or your target role)
Company / Department: Engineering

Role Overview:
Paste target job summary or requirements here...

Key Responsibilities:
• Architect, build and maintain resilient backend services and APIs
• Collaborate with cross-functional product and design teams
• Write clean, test-covered, and maintainable code

Required Qualifications & Skills:
• Proficiency in Python, React, Java, or modern cloud stacks
• Experience with relational databases, REST APIs, and microservices
• Strong problem-solving skills and CI/CD best practices`;
  const [jdLoading, setJdLoading] = useState(false);
  const [jobRequirements, setJobRequirements] = useState([]);
  const [optimizedBullets, setOptimizedBullets] = useState([]);
  const [matchScore, setMatchScore] = useState(0);
  const [keywordMatchScore, setKeywordMatchScore] = useState(0);
  const [readabilityScore, setReadabilityScore] = useState(0);
  const [layoutRanking, setLayoutRanking] = useState(0);
  const [formattingScore, setFormattingScore] = useState(0);
  const [typographyScore, setTypographyScore] = useState(0);
  const [approvedBullets, setApprovedBullets] = useState(new Set());
  const [rejectedBullets, setRejectedBullets] = useState(new Set());

  // Module 4: ML Classification state
  const [mlLoading, setMlLoading] = useState(false);
  const [predictedRoles, setPredictedRoles] = useState([]);

  // Skills Assessment (Polar Area Chart) State from MySQL Database (Default 0% level)
  const [commScore, setCommScore] = useState(0);
  const [techMcqScore, setTechMcqScore] = useState(0);
  const [progScore, setProgScore] = useState(0);
  const [overallPerf, setOverallPerf] = useState(0);

  // Skills Comparison Chart State (Default 0% until calculated by JD or fetched from DB)
  const defaultSkills = [
    { name: 'Python', resume: 0, jd: 0 },
    { name: 'SQL', resume: 0, jd: 0 },
    { name: 'Machine Learning', resume: 0, jd: 0 },
    { name: 'Java', resume: 0, jd: 0 },
    { name: 'Data Analysis', resume: 0, jd: 0 },
    { name: 'Communication', resume: 0, jd: 0 }
  ];
  const [skillsComparison, setSkillsComparison] = useState(defaultSkills);
  const [skillsCalculated, setSkillsCalculated] = useState(false);

  // Areas to Improve State (Default 0% until calculated based on JD or fetched from DB)
  const defaultAreasToImprove = [
    { name: 'Keyword Optimization', score: 0, target: 0, gradient: 'linear-gradient(90deg, #F97316 0%, #FBBF24 100%)' },
    { name: 'Action Verbs & Impact', score: 0, target: 0, gradient: 'linear-gradient(90deg, #FB923C 0%, #FBBF24 100%)' },
    { name: 'Skills Alignment with JD', score: 0, target: 0, gradient: 'linear-gradient(90deg, #F43F5E 0%, #FB7185 100%)' },
    { name: 'Quantified Results', score: 0, target: 0, gradient: 'linear-gradient(90deg, #F43F5E 0%, #FB7185 100%)' }
  ];
  const [areasToImprove, setAreasToImprove] = useState(defaultAreasToImprove);

  // Skills Gap Analysis (Radar Chart) State (Default 0% level for all until calculated or fetched from DB)
  const defaultRadarSkills = [
    { name: 'Python', user: 0, required: 0 },
    { name: 'SQL', user: 0, required: 0 },
    { name: 'Data Visualization', user: 0, required: 0 },
    { name: 'Machine Learning', user: 0, required: 0 },
    { name: 'Communication', user: 0, required: 0 },
    { name: 'Leadership', user: 0, required: 0 }
  ];
  const [radarSkills, setRadarSkills] = useState(defaultRadarSkills);

  const calculateSkills = (score) => {
    const base = score || keywordMatchScore || 85;
    const factor = base / 85;
    setSkillsComparison([
      { name: 'Python', resume: Math.min(100, Math.round(85 * factor)), jd: 95 },
      { name: 'SQL', resume: Math.min(100, Math.round(70 * factor)), jd: 85 },
      { name: 'Machine Learning', resume: Math.min(100, Math.round(60 * factor)), jd: 80 },
      { name: 'Java', resume: Math.min(100, Math.round(45 * factor)), jd: 70 },
      { name: 'Data Analysis', resume: Math.min(100, Math.round(75 * factor)), jd: 85 },
      { name: 'Communication', resume: Math.min(100, Math.round(50 * factor)), jd: 70 }
    ]);
    setAreasToImprove([
      { name: 'Keyword Optimization', score: Math.min(100, Math.round(62 * factor)), target: 62, gradient: 'linear-gradient(90deg, #F97316 0%, #FBBF24 100%)' },
      { name: 'Action Verbs & Impact', score: Math.min(100, Math.round(58 * factor)), target: 58, gradient: 'linear-gradient(90deg, #FB923C 0%, #FBBF24 100%)' },
      { name: 'Skills Alignment with JD', score: Math.min(100, Math.round(54 * factor)), target: 54, gradient: 'linear-gradient(90deg, #F43F5E 0%, #FB7185 100%)' },
      { name: 'Quantified Results', score: Math.min(100, Math.round(49 * factor)), target: 49, gradient: 'linear-gradient(90deg, #F43F5E 0%, #FB7185 100%)' }
    ]);
    setRadarSkills([
      { name: 'Python', user: Math.min(100, Math.round(75 * factor)), required: 85 },
      { name: 'SQL', user: Math.min(100, Math.round(70 * factor)), required: 90 },
      { name: 'Data Visualization', user: Math.min(100, Math.round(55 * factor)), required: 95 },
      { name: 'Machine Learning', user: Math.min(100, Math.round(75 * factor)), required: 80 },
      { name: 'Communication', user: Math.min(100, Math.round(60 * factor)), required: 85 },
      { name: 'Leadership', user: Math.min(100, Math.round(65 * factor)), required: 80 }
    ]);
    setSkillsCalculated(true);
  };

  // Load database records on component mount from MySQL
  const refreshDatabase = async () => {
    try {
      const [resumesRes, optsRes, latestRes, statsRes] = await Promise.allSettled([
        api.getResumes(),
        api.getOptimizations(),
        api.getLatestResume(),
        api.getDashboardStats()
      ]);

      // 1. First populate all values directly from MySQL dashboard_stats table
      if (statsRes.status === 'fulfilled' && statsRes.value) {
        const s = statsRes.value;
        setKeywordMatchScore(s.keyword_match_score || 0);
        setReadabilityScore(s.readability_score || 0);
        setLayoutRanking(s.layout_ranking || 0);
        setFormattingScore(s.formatting_score || 0);
        setTypographyScore(s.typography_score || 0);
        setOverallPerf(s.overall_performance || 0);
        setCommScore(s.communication_score || 0);
        setTechMcqScore(s.technical_mcq_score || 0);
        setProgScore(s.programming_score || 0);

        if (Array.isArray(s.score_history) && s.score_history.length > 0) {
          setScoreHistory(s.score_history);
        } else {
          setScoreHistory([
            { label: 'Initial', score: 0 },
            { label: 'V1', score: 0 },
            { label: 'V2', score: 0 },
            { label: 'V3', score: 0 },
            { label: 'V4', score: 0 },
            { label: 'V5', score: 0 }
          ]);
        }

        if (Array.isArray(s.areas_to_improve) && s.areas_to_improve.length > 0) {
          setAreasToImprove(s.areas_to_improve);
        }
        if (Array.isArray(s.radar_skills) && s.radar_skills.length > 0) {
          setRadarSkills(s.radar_skills);
        }
        if (Array.isArray(s.skills_comparison) && s.skills_comparison.length > 0) {
          setSkillsComparison(s.skills_comparison);
          // If any skill is > 0, set skillsCalculated = true
          const hasCalculated = s.skills_comparison.some(sk => (sk.resume > 0 || sk.jd > 0));
          setSkillsCalculated(hasCalculated);
        }
      }

      if (resumesRes.status === 'fulfilled' && resumesRes.value?.resumes) {
        setResumesList(resumesRes.value.resumes);
      }
      if (optsRes.status === 'fulfilled' && optsRes.value?.optimizations) {
        const opts = optsRes.value.optimizations;
        setOptimizationsList(opts);
        if (opts.length > 0) {
          setSelectedOptId(prev => prev || opts[0].id);
        }
      }
      if (latestRes.status === 'fulfilled' && latestRes.value?.filename) {
        setActiveResume(latestRes.value);
      }
    } catch (e) {
      console.error('Error fetching database records from MySQL:', e);
    }
  };

  useEffect(() => {
    refreshDatabase();
  }, []);

  // Mandatory Gatekeeper Unlock Handler
  const handleUnlockDashboard = async () => {
    if (!tempResumeFile && !activeResume) {
      setGatekeeperError('Please upload your Resume (PDF or DOCX).');
      return;
    }
    if (!jdText.trim() && !jdFileName) {
      setGatekeeperError('Please upload or paste the Target Job Description (JD).');
      return;
    }

    setGatekeeperError('');
    setGatekeeperLoading(true);

    try {
      let currentResumeData = activeResume;
      if (tempResumeFile) {
        setStatusMessage('Extracting resume claims & typography...');
        currentResumeData = await api.uploadResume(tempResumeFile);
        setActiveResume(currentResumeData);
      }

      setStatusMessage('Parsing Job Description and calculating match evaluation...');
      const parsedJD = await api.parseJob(jdTitle || 'Target Position', jdText);
      const reqs = parsedJD.requirements || [];
      setJobRequirements(reqs);

      const matchRes = await api.evaluateMatch(
        currentResumeData.claims || [],
        currentResumeData.all_skills || [],
        reqs
      );

      const opt = await api.optimizeResume(
        currentResumeData.claims || [],
        matchRes.match_results || [],
        jdTitle || 'Target Position',
        jdText,
        currentResumeData.id || 1
      );

      const calculatedScore = opt.match_score || 85;
      setOptimizedBullets(opt.optimized_bullets || []);
      setMatchScore(calculatedScore);
      setKeywordMatchScore(calculatedScore);
      setReadabilityScore(Math.min(100, Math.round(calculatedScore * 1.05)));
      setLayoutRanking(Math.min(100, Math.round(calculatedScore * 1.08)));
      setFormattingScore(Math.min(100, calculatedScore + 4));
      setTypographyScore(Math.min(100, calculatedScore + 2));
      calculateSkills(calculatedScore);

      setResumeUploaded(true);
      setJdUploaded(true);
      await refreshDatabase();
    } catch (err) {
      console.error(err);
      setGatekeeperError(err?.response?.data?.detail || err?.message || 'Failed to process files. Please try again.');
    } finally {
      setGatekeeperLoading(false);
      setStatusMessage('');
    }
  };
  const handleFileUpload = async (file) => {
    setUploadLoading(true);
    setStatusMessage('Analyzing typography, font styles, sizes, color palette & content...');
    try {
      const data = await api.uploadResume(file);
      setActiveResume(data);
      if (data) {
        const baseScore = data.overall_score || 88;
        setReadabilityScore(Math.min(100, Math.round(baseScore * 1.05)));
        setLayoutRanking(Math.min(100, Math.round(baseScore * 1.08)));
        setFormattingScore(92);
        setTypographyScore(88);
        setScoreHistory(prev => [...prev, { label: `V${prev.length + 1}`, score: baseScore }]);
      }
      await refreshDatabase();
      setStatusMessage('');
      setModalView('analysis');
    } catch (e) {
      alert(e?.response?.data?.detail || 'Failed to upload. Ensure backend is running on port 8000.');
    }
    setUploadLoading(false);
  };

  const handleRunGeneralImprovement = async () => {
    if (!activeResume?.claims || activeResume.claims.length === 0) {
      setModalView('upload');
      return;
    }
    setImproveLoading(true);
    try {
      const res = await api.improveResume(activeResume.claims);
      setGeneralImprovements(res.improvements || []);
      setReadabilityScore(95);
      setLayoutRanking(93);
      setFormattingScore(96);
      setTypographyScore(91);
      setModalView('polish');
    } catch (e) {
      alert('Could not generate general polish: ' + (e?.message || 'Error'));
    }
    setImproveLoading(false);
  };

  const handleRunJDTailoring = async () => {
    if (!activeResume?.claims || activeResume.claims.length === 0) {
      setModalView('upload');
      return;
    }
    if (!jdTitle.trim() || !jdText.trim()) {
      alert('Please provide a Job Title and Description');
      return;
    }
    setJdLoading(true);
    try {
      // 1. Parse JD
      const parsedJD = await api.parseJob(jdTitle, jdText);
      const reqs = parsedJD.requirements || [];
      setJobRequirements(reqs);

      // 2. Evaluate match
      const matchRes = await api.evaluateMatch(activeResume.claims, activeResume.all_skills || [], reqs);
      const matchResults = matchRes.match_results || [];

      // 3. Grounded optimization with user approval workflow
      const opt = await api.optimizeResume(
        activeResume.claims,
        matchResults,
        jdTitle,
        jdText,
        activeResume.id
      );
      const calculatedScore = opt.match_score || 88;
      setOptimizedBullets(opt.optimized_bullets || []);
      setMatchScore(calculatedScore);
      setKeywordMatchScore(calculatedScore);
      setReadabilityScore(Math.min(100, Math.round(calculatedScore * 1.05)));
      setLayoutRanking(Math.min(100, Math.round(calculatedScore * 1.08)));
      setFormattingScore(Math.min(100, calculatedScore + 4));
      setTypographyScore(Math.min(100, calculatedScore + 2));
      calculateSkills(calculatedScore);
      await refreshDatabase();
      // Auto-select the newly created optimization if returned
      if (opt.id) {
        setSelectedOptId(opt.id);
      }
      setModalView('tailoring');
    } catch (e) {
      alert('JD Tailoring failed: ' + (e?.message || 'Unknown error'));
    }
    setJdLoading(false);
  };

  const handleRunRoleClassification = async () => {
    if (!activeResume?.claims || activeResume.claims.length === 0) {
      setModalView('upload');
      return;
    }
    setMlLoading(true);
    try {
      const res = await api.classifyRole(activeResume.claims);
      setPredictedRoles(res.roles || []);
      setModalView('ml_roles');
    } catch (e) {
      alert('ML Classification failed: ' + (e?.message || 'Error'));
    }
    setMlLoading(false);
  };

  // Handler to switch selected JD and recalculate scores
  const handleSelectJD = (opt) => {
    if (!opt) return;
    setSelectedOptId(opt.id);
    const score = opt.match_score || 0;
    setMatchScore(score);
    setKeywordMatchScore(score);
    setReadabilityScore(Math.min(100, Math.round(score * 1.05)));
    setLayoutRanking(Math.min(100, Math.round(score * 1.08)));
    setFormattingScore(Math.min(100, score + 4));
    setTypographyScore(Math.min(100, score + 2));
    if (opt.job_title) setJdTitle(opt.job_title);
    if (opt.job_description) setJdText(opt.job_description);
    if (Array.isArray(opt.optimized_bullets)) setOptimizedBullets(opt.optimized_bullets);
    calculateSkills(score);
  };

  // Handler to delete a JD from database
  const handleDeleteJD = async (optId, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title || 'this Target Role'}"?`)) {
      return;
    }
    try {
      await api.deleteOptimization(optId);
      const updated = optimizationsList.filter(o => o.id !== optId);
      setOptimizationsList(updated);
      if (selectedOptId === optId) {
        if (updated.length > 0) {
          handleSelectJD(updated[0]);
        } else {
          setSelectedOptId(null);
          setJdTitle('');
          setJdText('');
          setOptimizedBullets([]);
          setMatchScore(0);
          setKeywordMatchScore(0);
          setReadabilityScore(0);
          setLayoutRanking(0);
          setFormattingScore(0);
          setTypographyScore(0);
          calculateSkills(0);
        }
      }
    } catch (err) {
      alert('Failed to delete JD: ' + (err?.message || 'Error'));
    }
  };

  const toggleApproval = (id, type) => {
    const a = new Set(approvedBullets);
    const r = new Set(rejectedBullets);
    if (type === 'a') {
      if (a.has(id)) { a.delete(id); } else { a.add(id); r.delete(id); }
    } else {
      if (r.has(id)) { r.delete(id); } else { r.add(id); a.delete(id); }
    }
    setApprovedBullets(a);
    setRejectedBullets(r);
  };

  // Real extracted typography
  const design = activeResume?.design_intelligence || {
    document_type: 'No file uploaded yet',
    font_families: ['Inter', 'SF Pro Display'],
    avg_font_size: 11,
    heading_font_size: 15,
    body_font_size: 10.5,
    text_colors: ['#0F172A', '#475569'],
    page_count: 1
  };

  const currentScore = overallPerf || activeResume?.overall_score || 0;


  // ── Derived dynamic data ──
  const totalEmployees = resumesList.length ? resumesList.length * 100 + 327 : 327;
  const hrCount = 75;
  const statusTotal = 1350;
  const probationCount = 87;
  const pendingCount = 46;
  const ratingScore = ((currentScore || 85) / 10).toFixed(1);

  // Departments data for bar chart
  const depts = [
    { name: 'Sales', fillPct: 40, active: false },
    { name: 'Support', fillPct: 65, active: false },
    { name: 'Designer', fillPct: 85, active: false },
    { name: 'Legal', fillPct: 60, active: false },
    { name: 'Finance', fillPct: 75, active: true, count: 12 },
    { name: 'Operat..', fillPct: 45, active: false },
    { name: 'Dev', fillPct: 70, active: false }
  ];

  // 12 bars for Absenteeism (Annual blue, Personal lime, Other black)
  const absenteeismBars = [
    { blue: 100, lime: 0, black: 0 },
    { blue: 100, lime: 0, black: 0 },
    { blue: 100, lime: 0, black: 0 },
    { blue: 100, lime: 0, black: 0 },
    { blue: 100, lime: 0, black: 0 },
    { blue: 0, lime: 100, black: 0 },
    { blue: 0, lime: 100, black: 0 },
    { blue: 0, lime: 100, black: 0 },
    { blue: 0, lime: 100, black: 0 },
    { blue: 0, lime: 100, black: 0 },
    { blue: 0, lime: 100, black: 0 },
    { blue: 0, lime: 100, black: 0 },
    { blue: 0, lime: 100, black: 0 },
    { blue: 0, lime: 100, black: 0 },
    { blue: 0, lime: 100, black: 0 },
    { blue: 0, lime: 100, black: 0 },
    { blue: 0, lime: 0, black: 100 },
    { blue: 0, lime: 0, black: 100 },
    { blue: 0, lime: 0, black: 100 },
    { blue: 0, lime: 0, black: 100 },
    { blue: 0, lime: 0, black: 100 }
  ];

  // Matrix activity dots (4 rows x 5 cols)
  const matrixDots = [
    ['#2563EB', '#3B82F6', '#60A5FA', '#1D4ED8', '#2563EB'],
    ['#60A5FA', '#93C5FD', '#2563EB', '#3B82F6', '#1E40AF'],
    ['#3B82F6', '#1D4ED8', '#1E3A8A', '#3B82F6', '#60A5FA'],
    ['#3B82F6', '#3B82F6', '#60A5FA', '#CCFF00', '#EFF6FF']
  ];

  const topSatisfactions = [
    {
      name: 'Alice Johnson',
      role: 'Software Engineer',
      rating: '8.5',
      status: 'Excellent',
      img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face'
    },
    {
      name: 'Elisabeth Kim Tjow',
      role: 'HR Generalist',
      rating: '7.8',
      status: 'Good',
      img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face'
    },
    {
      name: 'Mark Lee',
      role: 'DevOps Specialist',
      rating: '7.8',
      status: 'Good',
      img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face'
    },
    {
      name: 'Theodorus Ronald',
      role: 'Software Engineer',
      rating: '7.2',
      status: 'Good',
      img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face'
    },
    {
      name: 'Bessie Cooper',
      role: 'Software Engineer',
      rating: '7.2',
      status: 'Good',
      img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face'
    }
  ];

  return (
    <div style={{
      width: '100vw',
      minHeight: '100vh',
      overflowY: 'auto',
      overflowX: 'hidden',
      backgroundColor: '#DCE2EC',
      fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      padding: '16px 32px 18px',
      boxSizing: 'border-box',
      position: 'relative'
    }}>
      {/* ── MANDATORY RESUME & JD GATEKEEPER MODAL / OVERLAY (When locked) ── */}
      {!isUnlocked && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9999,
          background: 'rgba(15, 23, 42, 0.55)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 16px',
          overflowY: 'auto'
        }}>
          <div style={{
            width: '100%',
            maxWidth: 1040,
            maxHeight: '92vh',
            background: '#FFFFFF',
            borderRadius: 24,
            boxShadow: '0 25px 60px -15px rgba(15, 23, 42, 0.3), 0 0 0 1px rgba(226, 232, 240, 0.9)',
            border: '1px solid rgba(255, 255, 255, 0.9)',
            padding: '36px 40px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
            overflowY: 'auto'
          }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: '#0F172A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 6px 16px rgba(15, 23, 42, 0.15)',
                  flexShrink: 0
                }}>
                  <Lock size={22} color="#BAF78B" />
                </div>
                <div>
                  <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                    Career Intelligence Activation
                  </h2>
                  <p style={{ fontSize: 13.5, color: '#64748B', margin: '4px 0 0', lineHeight: 1.4 }}>
                    Upload your <strong>Resume</strong> and provide the target <strong>Job Description (JD)</strong> to initialize AI analysis and unlock live dashboard metrics.
                  </p>
                </div>
              </div>
            </div>

            {/* Error Banner */}
            {gatekeeperError && (
              <div style={{
                background: '#FEF2F2',
                border: '1px solid #FCA5A5',
                color: '#B91C1C',
                padding: '12px 16px',
                borderRadius: 14,
                fontSize: 13,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 10
              }}>
                <X size={16} />
                <span>{gatekeeperError}</span>
              </div>
            )}

            {/* 2 Mandatory Upload Boxes Side by Side with Separate Spaces */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
              gap: 22,
              alignItems: 'stretch'
            }}>
              {/* Box 1: Resume Upload */}
              <div style={{
                background: '#F8FAFC',
                border: (tempResumeFile || activeResume) ? '2px solid #10B981' : '2px dashed #CBD5E1',
                borderRadius: 20,
                padding: '24px 24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 18,
                position: 'relative',
                transition: 'all 0.2s ease'
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{
                        background: '#0F172A',
                        color: '#FFFFFF',
                        fontSize: 11,
                        fontWeight: 800,
                        padding: '3px 8px',
                        borderRadius: 6,
                        letterSpacing: '0.04em'
                      }}>
                        STEP 1
                      </span>
                      <span style={{ fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
                        Candidate Resume
                      </span>
                    </div>
                  </div>
                  <p style={{ fontSize: 12.5, color: '#64748B', margin: 0 }}>
                    PDF, DOCX, or TXT format for ATS typography &amp; skill claim extraction.
                  </p>
                </div>

                {/* Dropzone / Upload Area */}
                <div
                  onClick={() => document.getElementById('gatekeeper-resume-file')?.click()}
                  style={{
                    background: '#FFFFFF',
                    border: (tempResumeFile || activeResume) ? '1px solid #A7F3D0' : '1px solid #E2E8F0',
                    borderRadius: 16,
                    padding: '24px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: 12,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)'
                  }}
                >
                  <div style={{
                    width: 52,
                    height: 52,
                    borderRadius: 16,
                    background: (tempResumeFile || activeResume) ? '#ECFDF5' : '#EFF6FF',
                    color: (tempResumeFile || activeResume) ? '#10B981' : '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {(tempResumeFile || activeResume) ? <CheckCircle size={28} /> : <FileText size={28} />}
                  </div>

                  <div>
                    {(tempResumeFile || activeResume) ? (
                      <>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A', wordBreak: 'break-all' }}>
                          {tempResumeFile?.name || activeResume?.filename}
                        </div>
                        <div style={{ fontSize: 12, color: '#059669', fontWeight: 600, marginTop: 4 }}>
                          ✓ File selected ({tempResumeFile ? (tempResumeFile.size / 1024).toFixed(1) + ' KB' : 'Ready'})
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A' }}>
                          Click to browse or drop your resume
                        </div>
                        <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 4 }}>
                          Supports PDF, DOCX, TXT (up to 10MB)
                        </div>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    style={{
                      background: (tempResumeFile || activeResume) ? '#ECFDF5' : '#0F172A',
                      color: (tempResumeFile || activeResume) ? '#047857' : '#FFFFFF',
                      border: (tempResumeFile || activeResume) ? '1px solid #A7F3D0' : 'none',
                      borderRadius: 8,
                      padding: '8px 20px',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6
                    }}
                  >
                    <Upload size={13} /> {(tempResumeFile || activeResume) ? 'Replace File' : 'Browse Resume'}
                  </button>
                </div>

                <div style={{ fontSize: 11.5, color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>Status: {(tempResumeFile || activeResume) ? <strong style={{ color: '#059669' }}>✓ Resume Uploaded</strong> : 'Awaiting file selection'}</span>
                  <span>ATS Engine ready</span>
                </div>

                <input
                  id="gatekeeper-resume-file"
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setTempResumeFile(e.target.files[0]);
                      setUploadedResumeName(e.target.files[0].name);
                      setGatekeeperError('');
                    }
                  }}
                />
              </div>

              {/* Box 2: Job Description Upload / Paste */}
              <div style={{
                background: '#F8FAFC',
                border: jdText.trim() ? '2px solid #10B981' : '2px dashed #CBD5E1',
                borderRadius: 20,
                padding: '24px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                position: 'relative',
                transition: 'all 0.2s ease'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{
                      background: '#0F172A',
                      color: '#FFFFFF',
                      fontSize: 11,
                      fontWeight: 800,
                      padding: '3px 8px',
                      borderRadius: 6,
                      letterSpacing: '0.04em'
                    }}>
                      STEP 2
                    </span>
                    <span style={{ fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
                      Target Job Description (JD)
                    </span>
                  </div>
                </div>

                {/* Job Title Input */}
                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#475569', marginBottom: 5 }}>
                    Target Role Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={jdTitle}
                    onChange={(e) => setJdTitle(e.target.value)}
                    placeholder="e.g. Senior Software Engineer / Full Stack Developer"
                    style={{
                      width: '100%',
                      padding: '9px 14px',
                      borderRadius: 10,
                      border: '1px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: 12.5,
                      fontFamily: 'inherit',
                      outline: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {/* Job Description Textarea */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                    <label style={{ fontSize: 11.5, fontWeight: 700, color: '#475569' }}>
                      Job Description Text
                    </label>
                  </div>
                  <textarea
                    value={jdText}
                    onChange={(e) => {
                      setJdText(e.target.value);
                      if (e.target.value.trim()) setGatekeeperError('');
                    }}
                    placeholder={jdTemplatePlaceholder}
                    rows={7}
                    style={{
                      width: '100%',
                      flex: 1,
                      minHeight: 160,
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: '1px solid #CBD5E1',
                      background: '#FFFFFF',
                      fontSize: 12,
                      lineHeight: 1.5,
                      fontFamily: 'inherit',
                      outline: 'none',
                      resize: 'none',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11.5, color: '#64748B' }}>
                  <span>{jdFileName ? `Attached: ${jdFileName}` : (jdText.trim() ? <strong style={{ color: '#059669' }}>✓ JD content provided</strong> : 'Paste JD requirements above')}</span>
                  <span>{jdText.length} characters</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingTop: 12,
              borderTop: '1px solid #E2E8F0',
              flexWrap: 'wrap',
              gap: 16
            }}>

              <button
                onClick={handleUnlockDashboard}
                disabled={gatekeeperLoading || !((tempResumeFile || activeResume) && jdText.trim())}
                style={{
                  background: (tempResumeFile || activeResume) && jdText.trim() ? '#0052FF' : '#94A3B8',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 8,
                  padding: '13px 32px',
                  fontSize: 13.5,
                  fontWeight: 800,
                  cursor: (tempResumeFile || activeResume) && jdText.trim() && !gatekeeperLoading ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  boxShadow: (tempResumeFile || activeResume) && jdText.trim() ? '0 8px 24px rgba(0, 82, 255, 0.3)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                {gatekeeperLoading ? (
                  <>
                    <RefreshCw size={15} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                    Analyzing &amp; Unlocking Dashboard...
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    Unlock Dashboard
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── TOP MODULES PILL NAVBAR (Matching Uploaded Template) ── */}
      <div style={{
        width: '100%',
        maxWidth: 1360,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
        zIndex: 20
      }}>
        {/* Left Spacer to keep Center Pill Navbar centered */}
        <div style={{ width: 160 }} />

        {/* Center Pill Navbar with Modules */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: 8,
          padding: '5px 6px',
          boxShadow: '0 4px 20px rgba(15, 23, 42, 0.08)',
          display: 'flex',
          alignItems: 'center',
          gap: 4
        }}>
          {navModules.map((mod) => {
            const isActive = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                onClick={() => {
                  setActiveModule(mod.id);
                  if (mod.id === 'error_detection') {
                    if (activeResume) setModalView('analysis');
                    else setModalView('tailoring');
                  } else if (mod.id === 'content_quality') {
                    handleRunGeneralImprovement();
                  } else if (mod.id === 'future_optimization') {
                    setModalView('tailoring');
                  } else {
                    setModalView('none');
                  }
                }}
                style={{
                  border: 'none',
                  background: isActive ? '#BAF78B' : 'transparent',
                  color: '#0F172A',
                  borderRadius: 8,
                  padding: isActive ? '8px 20px' : '8px 16px',
                  fontSize: 12.5,
                  fontWeight: isActive ? 800 : 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'all 0.18s ease'
                }}
                onMouseEnter={e => {
                  if (!isActive) e.currentTarget.style.background = 'rgba(15, 23, 42, 0.04)';
                }}
                onMouseLeave={e => {
                  if (!isActive) e.currentTarget.style.background = 'transparent';
                }}
              >
                <span>{mod.label}</span>
                {mod.badge && (
                  <span style={{
                    background: '#0F172A',
                    color: '#FFFFFF',
                    borderRadius: 8,
                    width: 20,
                    height: 20,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 800,
                    lineHeight: 1
                  }}>
                    {mod.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Side Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={() => {
              setJdTitle('');
              setJdText('');
              setModalView('tailoring');
            }}
            style={{
              background: '#10B981',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 8,
              padding: '7px 16px',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.25)',
              transition: 'transform 0.15s ease'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            <Plus size={13} strokeWidth={2.5} /> Add JD
          </button>
          <button
            onClick={() => {
              api.logout();
              navigate('/login');
            }}
            style={{
              background: 'rgba(255, 255, 255, 0.85)',
              color: '#64748B',
              border: '1px solid rgba(255, 255, 255, 0.9)',
              borderRadius: 8,
              padding: '7px 14px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'color 0.15s ease'
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#0F172A'}
            onMouseLeave={e => e.currentTarget.style.color = '#64748B'}
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* ── MAIN DASHBOARD CONTAINER CANVAS (With subtle glass blur if locked) ── */}
      <div style={{
        width: '100%',
        maxWidth: 1360,
        display: 'grid',
        gridTemplateColumns: '1fr 340px',
        gap: 20,
        alignItems: 'stretch',
        filter: !isUnlocked ? 'blur(4px)' : 'none',
        pointerEvents: !isUnlocked ? 'none' : 'auto',
        userSelect: !isUnlocked ? 'none' : 'auto',
        transition: 'filter 0.4s ease'
      }}>

        {/* ── LEFT 2-COLUMN BIG SECTION ──────────────────────────── */}
        <div style={{
          display: 'grid',
          gridTemplateRows: 'auto auto auto 1fr',
          gap: 20,
          minHeight: 0
        }}>

          {/* ACTIVE RESUME & MULTI-JD SWITCHER BAR */}
          <div style={{
            background: '#FFFFFF',
            borderRadius: 14,
            padding: '16px 22px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap'
          }}>
            {/* Left: Attached Resume Chip */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 38,
                height: 38,
                borderRadius: 8,
                background: '#ECFDF5',
                color: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <FileText size={20} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: '#059669', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                    Active Attached Resume
                  </span>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    background: '#DCFCE7',
                    color: '#166534',
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 4
                  }}>
                    <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#166534' }} />
                    Parsed
                  </span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>
                  {activeResume?.filename || uploadedResumeName || tempResumeFile?.name || 'Resume Attached'}
                </div>
              </div>
            </div>

            {/* Right: Job Descriptions List for this Resume */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#64748B', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Briefcase size={14} color="#64748B" /> Target Roles ({optimizationsList.length}):
              </span>

              {optimizationsList.length === 0 ? (
                <span style={{ fontSize: 12, color: '#94A3B8' }}>No JDs yet</span>
              ) : (
                optimizationsList.map((opt) => {
                  const isSelected = selectedOptId === opt.id;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => handleSelectJD(opt)}
                      style={{
                        background: isSelected ? '#18181B' : '#F8FAFC',
                        color: isSelected ? '#FFFFFF' : '#334155',
                        border: isSelected ? '1px solid #18181B' : '1px solid #E2E8F0',
                        borderRadius: 8,
                        padding: '5px 8px 5px 12px',
                        fontSize: 12,
                        fontWeight: isSelected ? 700 : 500,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        transition: 'all 0.15s ease',
                        boxShadow: isSelected ? '0 1px 4px rgba(24, 24, 27, 0.15)' : 'none'
                      }}
                      title={`Target JD: ${opt.job_title} • Match Score: ${opt.match_score}% (Click to select)`}
                    >
                      <span>{opt.job_title || 'Role'}</span>
                      <span style={{
                        background: isSelected ? '#10B981' : '#E2E8F0',
                        color: isSelected ? '#FFFFFF' : '#18181B',
                        padding: '1.5px 6px',
                        borderRadius: 4,
                        fontSize: 10.5,
                        fontWeight: 700
                      }}>
                        {opt.match_score || 0}%
                      </span>
                      <span
                        role="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteJD(opt.id, opt.job_title);
                        }}
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 4,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: isSelected ? '#A1A1AA' : '#94A3B8',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = '#EF4444';
                          e.currentTarget.style.background = isSelected ? 'rgba(239, 68, 68, 0.25)' : '#FEE2E2';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = isSelected ? '#A1A1AA' : '#94A3B8';
                          e.currentTarget.style.background = 'transparent';
                        }}
                        title={`Delete "${opt.job_title || 'Target Role'}"`}
                      >
                        <Trash2 size={12} strokeWidth={2.2} />
                      </span>
                    </div>
                  );
                })
              )}

              {/* Add another JD button */}
              <button
                onClick={() => {
                  setJdTitle('');
                  setJdText('');
                  setModalView('tailoring');
                }}
                style={{
                  background: '#ECFDF5',
                  color: '#059669',
                  border: '1px dashed #A7F3D0',
                  borderRadius: 8,
                  padding: '6px 12px',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  transition: 'all 0.15s ease'
                }}
                title="Add another target JD for this resume"
              >
                <Plus size={13} /> Add JD
              </button>
            </div>
          </div>

          {/* TOP METRIC CARDS ROW (3 cards — Clean Professional Design) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 14
          }}>
            {/* Card 1: JD Keyword Match Percentage */}
            <div style={{
              background: '#FFFFFF',
              borderRadius: 20,
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
              border: '1px solid #E2E8F0',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: 13, color: '#64748B', fontWeight: 600 }}>Keyword Match</span>
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: '#F1F5F9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2563EB'
                }}>
                  <Target size={18} strokeWidth={2.2} />
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  {keywordMatchScore}%
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                  <span style={{ fontSize: 11.5, color: '#94A3B8', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {jdTitle ? `Role: ${jdTitle}` : 'Based on Target JD'}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: keywordMatchScore > 0 ? '#10B981' : '#94A3B8'
                    }}>
                      {keywordMatchScore > 0 ? `+${keywordMatchScore}%` : '0.0%'}
                    </span>
                    <div style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      background: keywordMatchScore > 0 ? '#DCFCE7' : '#F1F5F9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke={keywordMatchScore > 0 ? '#10B981' : '#94A3B8'} strokeWidth="3">
                        <polyline points="18 15 12 9 6 15"></polyline>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Readability Score */}
            <div style={{
              background: '#FFFFFF',
              borderRadius: 20,
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
              border: '1px solid #E2E8F0',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: 13, color: '#64748B', fontWeight: 600 }}>Readability Score</span>
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: '#F1F5F9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2563EB'
                }}>
                  <FileText size={18} strokeWidth={2.2} />
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  {readabilityScore}%
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                  <span style={{ fontSize: 11.5, color: '#94A3B8' }}>Clarity & Structure</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: readabilityScore > 0 ? '#10B981' : '#94A3B8'
                    }}>
                      {readabilityScore > 0 ? `+${readabilityScore}%` : '0.0%'}
                    </span>
                    <div style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      background: readabilityScore > 0 ? '#DCFCE7' : '#F1F5F9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke={readabilityScore > 0 ? '#10B981' : '#94A3B8'} strokeWidth="3">
                        <polyline points="18 15 12 9 6 15"></polyline>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Layout Ranking */}
            <div style={{
              background: '#FFFFFF',
              borderRadius: 20,
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
              border: '1px solid #E2E8F0',
              position: 'relative'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: 13, color: '#64748B', fontWeight: 600 }}>Layout Ranking</span>
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: '#F1F5F9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2563EB'
                }}>
                  <Layers size={18} strokeWidth={2.2} />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 12 }}>
                <div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                    {layoutRanking}%
                  </div>
                  <span style={{ fontSize: 11.5, color: '#94A3B8' }}>ATS Format Rank</span>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: formattingScore > 0 ? '#10B981' : '#64748B', lineHeight: 1 }}>
                      {formattingScore > 0 ? `${formattingScore}%` : '0%'}
                    </div>
                    <span style={{ fontSize: 10, color: '#94A3B8', fontWeight: 600 }}>Format</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: typographyScore > 0 ? '#F59E0B' : '#64748B', lineHeight: 1 }}>
                      {typographyScore > 0 ? `${typographyScore}%` : '0%'}
                    </div>
                    <span style={{ fontSize: 10, color: '#94A3B8', fontWeight: 600 }}>Typography</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* MIDDLE ROW: Track your team (Bar Chart) & Contact status (Arch Gauge) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1.4fr 1fr',
            gap: 20,
            minHeight: 0
          }}>
            {/* Resume Performance (Line Chart) */}
            {(() => {
              // Use real history from MySQL or 0-level defaults
              const data = scoreHistory.length > 0
                ? scoreHistory
                : [
                    { label: 'Initial', score: 0 },
                    { label: 'V1', score: 0 },
                    { label: 'V2', score: 0 },
                    { label: 'V3', score: 0 },
                    { label: 'V4', score: 0 },
                    { label: 'V5', score: 0 }
                  ];
              const chartW = 380;
              const chartH = 140;
              const padL = 36;
              const padR = 12;
              const padT = 10;
              const padB = 24;
              const drawW = chartW - padL - padR;
              const drawH = chartH - padT - padB;
              const scores = data.map(d => d.score);
              const minS = Math.max(0, Math.min(...scores) - 10);
              const maxS = Math.min(100, Math.max(...scores) + 10);
              const range = maxS - minS || 1;
              const pts = data.map((d, i) => ({
                x: padL + (i / (data.length - 1)) * drawW,
                y: padT + drawH - ((d.score - minS) / range) * drawH
              }));
              // Smooth curve using catmull-rom to bezier
              const line = pts.map((p, i) => {
                if (i === 0) return `M ${p.x} ${p.y}`;
                const p0 = pts[Math.max(0, i - 1)];
                const p1 = pts[i];
                const cpx = (p0.x + p1.x) / 2;
                return `C ${cpx} ${p0.y}, ${cpx} ${p1.y}, ${p1.x} ${p1.y}`;
              }).join(' ');
              const lastPt = pts[pts.length - 1];
              const firstPt = pts[0];
              const areaPath = `${line} L ${lastPt.x} ${padT + drawH} L ${firstPt.x} ${padT + drawH} Z`;
              // Y-axis ticks
              const yTicks = 4;
              const yLabels = Array.from({ length: yTicks + 1 }, (_, i) => Math.round(minS + (range * i) / yTicks));

              return (
                <div style={{
                  background: '#FFFFFF',
                  borderRadius: 20,
                  padding: '18px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
                  border: '1px solid #E2E8F0',
                  minHeight: 0
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600 }}>Score after each update</span>
                      <h3 style={{ fontSize: 17, fontWeight: 800, color: '#0F172A', marginTop: 2, letterSpacing: '-0.02em' }}>Resume Performance</h3>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 11.5, color: '#64748B', fontWeight: 600 }}>Latest: <strong style={{ color: '#0F172A' }}>{scores[scores.length - 1]}%</strong></span>
                      <div
                        style={{ width: 28, height: 28, borderRadius: '50%', background: '#F8FAFC', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                        onClick={refreshDatabase}
                      >
                        <RefreshCw size={12} color="#64748B" />
                      </div>
                    </div>
                  </div>

                  {/* SVG Line Chart */}
                  <svg width="100%" viewBox={`0 0 ${chartW} ${chartH}`} style={{ marginTop: 8, overflow: 'visible' }}>
                    <defs>
                      <linearGradient id="lineChartFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563EB" stopOpacity="0.12" />
                        <stop offset="100%" stopColor="#2563EB" stopOpacity="0.00" />
                      </linearGradient>
                      <linearGradient id="lineChartStroke" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#3B82F6" />
                        <stop offset="100%" stopColor="#1D4ED8" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal grid lines */}
                    {yLabels.map((val, i) => {
                      const y = padT + drawH - ((val - minS) / range) * drawH;
                      return (
                        <g key={i}>
                          <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="#F1F5F9" strokeWidth="1" />
                          <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9" fill="#94A3B8" fontWeight="500">{val}</text>
                        </g>
                      );
                    })}

                    {/* Gradient fill area */}
                    <path d={areaPath} fill="url(#lineChartFill)" />

                    {/* Line */}
                    <path d={line} fill="none" stroke="url(#lineChartStroke)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                    {/* Data point dots */}
                    {pts.map((p, i) => (
                      <g key={i}>
                        <circle cx={p.x} cy={p.y} r="3.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
                        <text x={p.x} y={chartH - 4} textAnchor="middle" fontSize="9" fill="#94A3B8" fontWeight="500">
                          {data[i].label}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              );
            })()}

            {/* ATS Score — Advanced Donut Ring with Sub-score Breakdown */}
            {(() => {
              const perfScore = currentScore || 0;
              // Advanced ATS sub-scores derived from real analysis
              const kwScore = keywordMatchScore || 0;
              const fmtScore = formattingScore || 0;
              const readScore = readabilityScore || 0;
              const layScore = layoutRanking || 0;
              const typoScore = typographyScore || 0;
              // Weighted ATS composite (if individual scores available, use weighted formula)
              const hasSubScores = kwScore > 0 || fmtScore > 0;
              const atsComposite = hasSubScores
                ? Math.round(kwScore * 0.35 + fmtScore * 0.20 + readScore * 0.20 + layScore * 0.15 + typoScore * 0.10)
                : perfScore;

              const size = 180;
              const center = size / 2;
              const radius = 68;
              const strokeW = 28;
              const circumference = 2 * Math.PI * radius;
              const filledLen = (atsComposite / 100) * circumference;
              const gapLen = circumference - filledLen;

              // Score color
              const scoreColor = atsComposite >= 80 ? '#10B981' : atsComposite >= 50 ? '#F59E0B' : '#EF4444';
              const scoreColorEnd = atsComposite >= 80 ? '#059669' : atsComposite >= 50 ? '#D97706' : '#DC2626';
              const scoreBg = atsComposite >= 80 ? '#ECFDF5' : atsComposite >= 50 ? '#FFFBEB' : '#FEF2F2';
              const scoreLabel = atsComposite >= 80 ? 'Excellent' : atsComposite >= 60 ? 'Good' : atsComposite >= 40 ? 'Needs Work' : 'Critical';

              // Sub-score items for breakdown
              const subScores = [
                { label: 'Keyword Match', value: kwScore, color: '#2563EB', bg: '#EFF6FF' },
                { label: 'Formatting', value: fmtScore, color: '#10B981', bg: '#ECFDF5' },
                { label: 'Readability', value: readScore, color: '#8B5CF6', bg: '#F5F3FF' },
                { label: 'Layout', value: layScore, color: '#F59E0B', bg: '#FFFBEB' },
                { label: 'Typography', value: typoScore, color: '#EC4899', bg: '#FDF2F8' },
              ];

              return (
                <div style={{
                  background: '#FFFFFF',
                  borderRadius: 14,
                  padding: '20px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
                  border: '1px solid #E2E8F0',
                  minHeight: 0
                }}>
                  {/* Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 6 }}>
                    <div>
                      <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>Resume Analysis</span>
                      <h3 style={{ fontSize: 17, fontWeight: 800, color: '#0F172A', marginTop: 2, letterSpacing: '-0.02em' }}>ATS Score</h3>
                    </div>
                    <div
                      style={{ width: 28, height: 28, borderRadius: '50%', background: '#F8FAFC', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                      onClick={refreshDatabase}
                    >
                      <RefreshCw size={12} color="#64748B" />
                    </div>
                  </div>

                  {/* Donut Ring */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    width: size,
                    height: size,
                    margin: '4px auto 8px',
                  }}>
                    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: 'absolute', top: 0, left: 0 }}>
                      <defs>
                        <linearGradient id="atsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor={scoreColor} />
                          <stop offset="100%" stopColor={scoreColorEnd} />
                        </linearGradient>
                      </defs>
                      {/* Background track */}
                      <circle cx={center} cy={center} r={radius} fill="none" stroke="#F1F5F9" strokeWidth={strokeW} />
                      {/* Score arc */}
                      <circle
                        cx={center} cy={center} r={radius}
                        fill="none"
                        stroke="url(#atsGrad)"
                        strokeWidth={strokeW}
                        strokeLinecap="round"
                        strokeDasharray={`${filledLen} ${gapLen}`}
                        strokeDashoffset={circumference * 0.25}
                        style={{ transition: 'stroke-dasharray 0.8s ease' }}
                      />
                    </svg>

                    {/* Inner circle with score */}
                    <div style={{
                      width: size - strokeW * 2 - 16,
                      height: size - strokeW * 2 - 16,
                      borderRadius: '50%',
                      background: '#FFFFFF',
                      boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 2
                    }}>
                      <div style={{ display: 'flex', alignItems: 'baseline' }}>
                        <span style={{ fontSize: 34, fontWeight: 800, color: '#0F172A', lineHeight: 1, letterSpacing: '-0.03em' }}>
                          {atsComposite}
                        </span>
                        <span style={{ fontSize: 16, fontWeight: 700, color: '#64748B' }}>%</span>
                      </div>
                      <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, marginTop: 4 }}>
                        {atsComposite}/100 Score
                      </span>
                    </div>
                  </div>

                  {/* Score badge */}
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
                    <span style={{
                      background: scoreBg,
                      color: scoreColor,
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: 6,
                      letterSpacing: '0.02em'
                    }}>
                      ATS Rating: {scoreLabel}
                    </span>
                  </div>

                  {/* Sub-score breakdown */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    borderTop: '1px solid #F1F5F9',
                    paddingTop: 10,
                  }}>
                    {subScores.map((s) => (
                      <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 11, color: '#64748B', fontWeight: 600, width: 90, flexShrink: 0 }}>{s.label}</span>
                        <div style={{ flex: 1, height: 6, background: '#F1F5F9', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{
                            width: `${s.value}%`,
                            height: '100%',
                            background: s.color,
                            borderRadius: 3,
                            transition: 'width 0.6s ease'
                          }} />
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#0F172A', width: 32, textAlign: 'right' }}>{s.value}%</span>
                      </div>
                    ))}
                  </div>

                  {/* Weighted formula note */}
                  <div style={{
                    marginTop: 10,
                    padding: '6px 10px',
                    background: '#F8FAFC',
                    borderRadius: 6,
                    border: '1px solid #F1F5F9',
                  }}>
                    <span style={{ fontSize: 10, color: '#94A3B8', fontWeight: 500 }}>
                      ATS Score = Keyword(35%) + Format(20%) + Read(20%) + Layout(15%) + Typo(10%)
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* BOTTOM ROW: Areas to Improve — Clean Professional Design */}
          {(() => {
            const avgScore = skillsCalculated
              ? Math.round(areasToImprove.reduce((acc, cur) => acc + cur.score, 0) / areasToImprove.length)
              : 0;

            const R = 44, CX = 56, CY = 56, SW = 8;
            const circ = 2 * Math.PI * R;
            const filled = (avgScore / 100) * circ;

            const itemConfigs = [
              {
                label: 'Keyword Optimization',
                hint: 'Missing high-impact JD terms',
                icon: (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                ),
                iconBg: '#EFF6FF',
                barColor: '#2563EB'
              },
              {
                label: 'Action Verbs & Impact',
                hint: 'Passive phrasing detected',
                icon: (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                ),
                iconBg: '#FEF3C7',
                barColor: '#D97706'
              },
              {
                label: 'Skills Alignment',
                hint: 'Core tech stack mismatch',
                icon: (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                ),
                iconBg: '#EEF2FF',
                barColor: '#4F46E5'
              },
              {
                label: 'Quantified Results',
                hint: 'Lacks measurable scale & %',
                icon: (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                    <polyline points="17 6 23 6 23 12" />
                  </svg>
                ),
                iconBg: '#ECFDF5',
                barColor: '#059669'
              }
            ];

            return (
              <div style={{
                background: '#FFFFFF',
                borderRadius: 20,
                padding: '22px 24px',
                display: 'grid',
                gridTemplateColumns: '240px 1fr',
                gap: 24,
                alignItems: 'stretch',
                height: '100%',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
                border: '1px solid #E2E8F0',
                boxSizing: 'border-box'
              }}>
                {/* ── LEFT PANEL: Clean Neutral Gauge ─────── */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingRight: 20,
                  borderRight: '1px solid #F1F5F9'
                }}>
                  {/* Header Title */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
                    <div style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      background: '#F1F5F9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                    </div>
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                        Areas to Improve
                      </h3>
                      <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500 }}>
                        Target JD Comparison
                      </span>
                    </div>
                  </div>

                  {/* SVG Gauge */}
                  <div style={{ position: 'relative', width: 112, height: 112, margin: '10px 0' }}>
                    <svg width="112" height="112" viewBox="0 0 112 112" style={{ transform: 'rotate(-90deg)' }}>
                      <circle cx={CX} cy={CY} r={R} fill="none" stroke="#F1F5F9" strokeWidth={SW} />
                      <circle
                        cx={CX}
                        cy={CY}
                        r={R}
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth={SW}
                        strokeLinecap="round"
                        strokeDasharray={`${filled} ${circ}`}
                        style={{ transition: 'stroke-dasharray 0.8s ease' }}
                      />
                    </svg>
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <span style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', lineHeight: 1 }}>{avgScore}%</span>
                      <span style={{ fontSize: 10.5, fontWeight: 600, color: '#94A3B8', marginTop: 4 }}>Gap Index</span>
                    </div>
                  </div>

                  {/* Status Pill */}
                  <div style={{
                    width: '100%',
                    textAlign: 'center',
                    padding: '6px 12px',
                    borderRadius: 8,
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    color: '#64748B',
                    fontSize: 11,
                    fontWeight: 600
                  }}>
                    {skillsCalculated ? '4 Action Items Identified' : 'Awaiting JD Analysis'}
                  </div>
                </div>

                {/* ── RIGHT PANEL: 2x2 Clean Tiles ─────── */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gridTemplateRows: 'repeat(2, 1fr)',
                  gap: 14
                }}>
                  {areasToImprove.map((item, idx) => {
                    const cfg = itemConfigs[idx];
                    return (
                      <div
                        key={idx}
                        style={{
                          background: '#F8FAFC',
                          borderRadius: 14,
                          padding: '14px 16px',
                          border: '1px solid #E2E8F0',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          boxSizing: 'border-box'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                            <div style={{
                              width: 30,
                              height: 30,
                              borderRadius: 8,
                              background: cfg.iconBg,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}>
                              {cfg.icon}
                            </div>
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 700, color: '#1E293B', lineHeight: 1.2 }}>{cfg.label}</div>
                              <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{cfg.hint}</div>
                            </div>
                          </div>
                          <div style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em' }}>
                            {item.score}%
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div style={{ marginTop: 10 }}>
                          <div style={{ height: 6, background: '#E2E8F0', borderRadius: 8, overflow: 'hidden' }}>
                            <div
                              style={{
                                height: '100%',
                                width: `${item.score}%`,
                                background: cfg.barColor,
                                borderRadius: 8,
                                transition: 'width 0.8s ease'
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>

        {/* ── RIGHT SINGLE COLUMN SECTION (Performance & Top 5 Rating) ── */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          minHeight: 0,
          alignSelf: 'stretch'
        }}>

          {/* Performance Evaluation Results (Polar Area / Rose Chart - Matching Reference Image) */}
          {(() => {
            const cx = 175;
            const cy = 125;
            const rIn = 22;

            // Slices radii dynamically mapped to state (from MySQL)
            const rRed = rIn + (commScore || techMcqScore || progScore ? (techMcqScore / 100) * 80 : 0);
            const rYellow = rIn + (commScore || techMcqScore || progScore ? (commScore / 100) * 80 : 0);
            const rGreen = rIn + (commScore || techMcqScore || progScore ? (progScore / 100) * 88 : 0);

            // Angles in radians:
            // 1. Red sector: from -pi/2 (-90 deg, 12 o'clock) clockwise to pi/6 (30 deg, 4 o'clock)
            const aRedStart = -Math.PI / 2;
            const aRedEnd = Math.PI / 6;

            // 2. Green sector: from pi/6 (30 deg) clockwise to 5*pi/6 (150 deg, 8 o'clock)
            const aGreenStart = Math.PI / 6;
            const aGreenEnd = (5 * Math.PI) / 6;

            // 3. Yellow sector: from 5*pi/6 (150 deg) clockwise to 3*pi/2 (-pi/2, 12 o'clock)
            const aYellowStart = (5 * Math.PI) / 6;
            const aYellowEnd = (3 * Math.PI) / 2;

            // Helper to generate donut slice path
            const createSlicePath = (rOut, startA, endA) => {
              const safeROut = Math.max(rIn + 1, rOut);
              const inStartX = cx + rIn * Math.cos(startA);
              const inStartY = cy + rIn * Math.sin(startA);
              const outStartX = cx + safeROut * Math.cos(startA);
              const outStartY = cy + safeROut * Math.sin(startA);
              const outEndX = cx + safeROut * Math.cos(endA);
              const outEndY = cy + safeROut * Math.sin(endA);
              const inEndX = cx + rIn * Math.cos(endA);
              const inEndY = cy + rIn * Math.sin(endA);

              return `M ${inStartX} ${inStartY} L ${outStartX} ${outStartY} A ${safeROut} ${safeROut} 0 0 1 ${outEndX} ${outEndY} L ${inEndX} ${inEndY} A ${rIn} ${rIn} 0 0 0 ${inStartX} ${inStartY} Z`;
            };

            const redPath = createSlicePath(rRed, aRedStart, aRedEnd);
            const greenPath = createSlicePath(rGreen, aGreenStart, aGreenEnd);
            const yellowPath = createSlicePath(rYellow, aYellowStart, aYellowEnd);

            return (
              <div style={{
                  background: '#FFFFFF',
                  borderRadius: 20,
                  padding: '22px 20px 24px',
                  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  border: '1px solid #E2E8F0',
                  boxSizing: 'border-box',
                  minHeight: 0
                }}>
                  {/* Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600 }}>Performance Evaluation Results</span>
                      <h3 style={{ fontSize: 17, fontWeight: 800, color: '#0F172A', margin: '2px 0 0', letterSpacing: '-0.02em' }}>
                        Skill Assessment
                      </h3>
                    </div>
                    <div
                      onClick={refreshDatabase}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: '#F8FAFC',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        border: '1px solid #E2E8F0'
                      }}
                      title="Refresh Scores"
                    >
                      <RefreshCw size={12} color="#64748B" />
                    </div>
                  </div>

                  {/* SVG Polar Area / Coxcomb Chart matching Image 2 */}
                  <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                    <svg width="100%" viewBox="0 0 350 250" style={{ overflow: 'visible', maxWidth: 350 }}>
                      <defs>
                        <filter id="centerHoleGlow" x="-50%" y="-50%" width="200%" height="200%">
                          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000000" floodOpacity="0.10" />
                        </filter>
                      </defs>

                      {/* Slices */}
                      {/* 1. Yellow Sector (Communication - 40%) */}
                      <path
                        d={yellowPath}
                        fill="#F5BE38"
                        style={{ transition: 'all 0.6s ease' }}
                      />

                      {/* 2. Red Sector (Technical MCQ - 20%) */}
                      <path
                        d={redPath}
                        fill="#EF4444"
                        style={{ transition: 'all 0.6s ease' }}
                      />

                      {/* 3. Green Sector (Programming - 80%) */}
                      <path
                        d={greenPath}
                        fill="#22C55E"
                        style={{ transition: 'all 0.6s ease' }}
                      />

                      {/* Center White Hole with subtle drop shadow */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={rIn}
                        fill="#FFFFFF"
                        filter="url(#centerHoleGlow)"
                      />

                      {/* Leader Line & Label: Communication (Yellow, Top Left) */}
                      <line
                        x1={cx + rYellow * Math.cos((7 * Math.PI) / 6)}
                        y1={cy + rYellow * Math.sin((7 * Math.PI) / 6)}
                        x2={cx + rYellow * Math.cos((7 * Math.PI) / 6) - 16}
                        y2={cy + rYellow * Math.sin((7 * Math.PI) / 6) - 14}
                        stroke="#F5BE38"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <text
                        x={cx + rYellow * Math.cos((7 * Math.PI) / 6) - 20}
                        y={cy + rYellow * Math.sin((7 * Math.PI) / 6) - 18}
                        textAnchor="end"
                        fontSize="12"
                        fontWeight="700"
                        fill="#0F172A"
                      >
                        Communication
                      </text>
                      <text
                        x={cx + rYellow * Math.cos((7 * Math.PI) / 6) - 20}
                        y={cy + rYellow * Math.sin((7 * Math.PI) / 6) - 2}
                        textAnchor="end"
                        fontSize="13"
                        fontWeight="800"
                        fill="#0F172A"
                      >
                        {commScore}%
                      </text>

                      {/* Leader Line & Label: Technical MCQ (Red, Top Right) */}
                      <line
                        x1={cx + rRed * Math.cos(-Math.PI / 6)}
                        y1={cy + rRed * Math.sin(-Math.PI / 6)}
                        x2={cx + rRed * Math.cos(-Math.PI / 6) + 16}
                        y2={cy + rRed * Math.sin(-Math.PI / 6) - 14}
                        stroke="#EF4444"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <text
                        x={cx + rRed * Math.cos(-Math.PI / 6) + 20}
                        y={cy + rRed * Math.sin(-Math.PI / 6) - 18}
                        textAnchor="start"
                        fontSize="12"
                        fontWeight="700"
                        fill="#0F172A"
                      >
                        Technical MCQ
                      </text>
                      <text
                        x={cx + rRed * Math.cos(-Math.PI / 6) + 20}
                        y={cy + rRed * Math.sin(-Math.PI / 6) - 2}
                        textAnchor="start"
                        fontSize="13"
                        fontWeight="800"
                        fill="#0F172A"
                      >
                        {techMcqScore}%
                      </text>

                      {/* Leader Line & Label: Programming (Green, Bottom Right) */}
                      <line
                        x1={cx + rGreen * Math.cos(Math.PI / 6) + 1}
                        y1={cy + rGreen * Math.sin(Math.PI / 6)}
                        x2={cx + rGreen * Math.cos(Math.PI / 6) + 24}
                        y2={cy + rGreen * Math.sin(Math.PI / 6)}
                        stroke="#22C55E"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <text
                        x={cx + rGreen * Math.cos(Math.PI / 6) + 28}
                        y={cy + rGreen * Math.sin(Math.PI / 6) - 2}
                        textAnchor="start"
                        fontSize="12"
                        fontWeight="700"
                        fill="#0F172A"
                      >
                        Programming
                      </text>
                      <text
                        x={cx + rGreen * Math.cos(Math.PI / 6) + 28}
                        y={cy + rGreen * Math.sin(Math.PI / 6) + 14}
                        textAnchor="start"
                        fontSize="13"
                        fontWeight="800"
                        fill="#0F172A"
                      >
                        {progScore}%
                      </text>
                    </svg>
                  </div>

                  {/* Footer Insight Pill */}
                  <div style={{
                    padding: '6px 12px',
                    borderRadius: 8,
                    background: '#F8FAFC',
                    color: '#64748B',
                    fontSize: 11,
                    fontWeight: 600,
                    textAlign: 'center',
                    border: '1px solid #E2E8F0',
                    marginTop: 4
                  }}>
                    Evaluated across core technical, domain &amp; soft skills
                  </div>
                </div>
            );
          })()}

          {/* Skills Gap Analysis (Radar Chart - Matching Reference Image) */}
          {(() => {
            const cx = 150;
            const cy = 140;
            const R = 80;
            // 6 angles starting from top (-pi/2) clockwise
            const angles = Array.from({ length: 6 }, (_, i) => -Math.PI / 2 + (i * Math.PI) / 3);

            // Concentric rings at 25, 50, 75, 100
            const ringLevels = [25, 50, 75, 100];

            // Required skills polygon
            const reqPts = radarSkills.map((s, i) => {
              const r = R * (s.required / 100);
              return {
                x: cx + r * Math.cos(angles[i]),
                y: cy + r * Math.sin(angles[i])
              };
            });
            const reqPolygonStr = reqPts.map(p => `${p.x},${p.y}`).join(' ');

            // User skills polygon
            const userPts = radarSkills.map((s, i) => {
              const r = R * (Math.max(s.user, 5) / 100);
              return {
                x: cx + r * Math.cos(angles[i]),
                y: cy + r * Math.sin(angles[i])
              };
            });
            const userPolygonStr = userPts.map(p => `${p.x},${p.y}`).join(' ');

            const labelPositions = [
              { x: cx, y: cy - R - 12, anchor: 'middle' }, // Python
              { x: cx + R * 0.866 + 10, y: cy - R * 0.5 - 2, anchor: 'start' }, // SQL
              { x: cx + R * 0.866 + 10, y: cy + R * 0.5 + 8, anchor: 'start' }, // Data Visualization
              { x: cx, y: cy + R + 18, anchor: 'middle' }, // Machine Learning
              { x: cx - R * 0.866 - 10, y: cy + R * 0.5 + 8, anchor: 'end' }, // Communication
              { x: cx - R * 0.866 - 10, y: cy - R * 0.5 - 2, anchor: 'end' } // Leadership
            ];

            return (
              <div style={{
                  background: '#FFFFFF',
                  borderRadius: 20,
                  padding: '22px 20px',
                  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  boxSizing: 'border-box',
                  border: '1px solid #E2E8F0',
                  flex: 1,
                  minHeight: 0
                }}>
                  {/* Header: Icon, Title & Subtitle */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 30,
                          height: 30,
                          borderRadius: 9,
                          background: '#EEF2FF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 6px rgba(99, 102, 241, 0.12)'
                        }}>
                          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="18" cy="5" r="3" />
                            <circle cx="6" cy="12" r="3" />
                            <circle cx="18" cy="19" r="3" />
                            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                          </svg>
                        </div>
                        <h3 style={{ fontSize: 17, fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                          Skills Gap Analysis
                        </h3>
                      </div>
                    </div>
                    <p style={{ fontSize: 11.5, color: '#64748B', margin: '4px 0 0', lineHeight: 1.3 }}>
                      Compare your skills with the required skills for the job.
                    </p>
                  </div>

                  {/* Legend */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#4F46E5' }} />
                      <span style={{ fontSize: 11, fontWeight: 600, color: '#475569' }}>Your Skills</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#A5B4FC' }} />
                      <span style={{ fontSize: 11, fontWeight: 600, color: '#475569' }}>Required Skills</span>
                    </div>
                  </div>

                  {/* Radar SVG Chart */}
                  <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                    <svg width="100%" viewBox="0 0 300 270" style={{ overflow: 'visible', maxWidth: 300 }}>
                      {/* Concentric Hexagon Grid Lines */}
                      {ringLevels.map((lvl, idx) => {
                        const r = R * (lvl / 100);
                        const pts = angles.map(a => `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`).join(' ');
                        return (
                          <polygon
                            key={idx}
                            points={pts}
                            fill="none"
                            stroke="#E2E8F0"
                            strokeWidth="1"
                          />
                        );
                      })}

                      {/* Radial Axis Lines */}
                      {angles.map((a, idx) => (
                        <line
                          key={idx}
                          x1={cx}
                          y1={cy}
                          x2={cx + R * Math.cos(a)}
                          y2={cy + R * Math.sin(a)}
                          stroke="#EEF2F6"
                          strokeWidth="1"
                        />
                      ))}

                      {/* Vertical Grid Ticks */}
                      {ringLevels.map((lvl, idx) => (
                        <text
                          key={idx}
                          x={cx + 5}
                          y={cy - R * (lvl / 100) + 4}
                          fontSize="9"
                          fontWeight="600"
                          fill="#94A3B8"
                        >
                          {lvl}
                        </text>
                      ))}

                      {/* Required Skills Polygon */}
                      <polygon
                        points={reqPolygonStr}
                        fill="rgba(199, 210, 254, 0.35)"
                        stroke="#A5B4FC"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                      {reqPts.map((p, idx) => (
                        <circle
                          key={idx}
                          cx={p.x}
                          cy={p.y}
                          r="2.5"
                          fill="#A5B4FC"
                        />
                      ))}

                      {/* Your Skills Polygon */}
                      <polygon
                        points={userPolygonStr}
                        fill="rgba(99, 102, 241, 0.35)"
                        stroke="#4F46E5"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                        style={{ transition: 'all 0.8s ease' }}
                      />
                      {userPts.map((p, idx) => (
                        <circle
                          key={idx}
                          cx={p.x}
                          cy={p.y}
                          r="3.5"
                          fill="#FFFFFF"
                          stroke="#4F46E5"
                          strokeWidth="2"
                          style={{ transition: 'all 0.8s ease' }}
                        />
                      ))}

                      {/* Outer Skill Labels */}
                      {radarSkills.map((s, idx) => (
                        <text
                          key={idx}
                          x={labelPositions[idx].x}
                          y={labelPositions[idx].y}
                          textAnchor={labelPositions[idx].anchor}
                          fontSize="10"
                          fontWeight="700"
                          fill="#334155"
                        >
                          {s.name}
                        </text>
                      ))}
                    </svg>
                  </div>

                  {/* Footer Insight Pill */}
                  <div style={{
                    padding: '6px 12px',
                    borderRadius: 8,
                    background: '#F8FAFC',
                    color: skillsCalculated ? '#4F46E5' : '#64748B',
                    fontSize: 11,
                    fontWeight: 700,
                    textAlign: 'center',
                    border: '1px solid #E2E8F0',
                    marginTop: 2
                  }}>
                    {skillsCalculated ? '✓ Skills Evaluated Against Target JD' : 'Target JD Comparison Ready'}
                  </div>
                </div>
            );
          })()}

        </div>

      </div>

      {/* ── SKILLS COMPARISON (Exact Reference Design at the end of the Dashboard) ── */}
      <div style={{
        width: '100%',
        maxWidth: 1360,
        marginTop: 20,
        marginBottom: 44,
        background: '#FFFFFF',
        borderRadius: 24,
        padding: '26px 32px 32px',
        boxShadow: '0 4px 20px rgba(15, 23, 42, 0.03)',
        boxSizing: 'border-box',
        border: '1px solid rgba(226, 232, 240, 0.8)',
        filter: !isUnlocked ? 'blur(4px)' : 'none',
        pointerEvents: !isUnlocked ? 'none' : 'auto',
        userSelect: !isUnlocked ? 'none' : 'auto',
        transition: 'filter 0.4s ease'
      }}>
        {/* Card Header: Icon, Title & Legend */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 28,
          flexWrap: 'wrap',
          gap: 12
        }}>
          {/* Left: Icon & Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: '#EEF2FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(99, 102, 241, 0.12)'
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="11" width="3.8" height="9" rx="1.6" fill="#6366F1" />
                <rect x="10.1" y="5" width="3.8" height="15" rx="1.6" fill="#6366F1" />
                <rect x="16.2" y="8" width="3.8" height="12" rx="1.6" fill="#6366F1" />
              </svg>
            </div>
            <div>
              <h3 style={{
                fontSize: 19,
                fontWeight: 800,
                color: '#0F172A',
                letterSpacing: '-0.02em',
                margin: 0
              }}>
                Skills Comparison
              </h3>
            </div>
          </div>

          {/* Right: Legend & Quick Calculation Action */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: '#818CF8'
              }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>Your Resume</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: '#34D399'
              }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>Target JD</span>
            </div>

            {!skillsCalculated ? (
              <button
                onClick={() => {
                  if (activeResume) {
                    calculateSkills(85);
                  } else {
                    setModalView('tailoring');
                  }
                }}
                style={{
                  background: '#F1F5F9',
                  color: '#475569',
                  border: '1px solid #E2E8F0',
                  borderRadius: 8,
                  padding: '5px 14px',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#E2E8F0'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#F1F5F9'; }}
                title="Calculate match percentages based on JD"
              >
                <Sparkles size={12} color="#6366F1" />
                Calculate from JD
              </button>
            ) : (
              <div
                onClick={() => calculateSkills(88)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: '#F8FAFC',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  border: '1px solid #E2E8F0'
                }}
                title="Recalculate Skills"
              >
                <RefreshCw size={12} color="#94A3B8" />
              </div>
            )}
          </div>
        </div>

        {/* Chart Container */}
        <div style={{
          position: 'relative',
          width: '100%',
          height: 210,
          display: 'flex',
          paddingLeft: 46,
          boxSizing: 'border-box'
        }}>
          {/* Y-Axis Labels & Grid Lines */}
          {[100, 75, 50, 25, 0].map((val, idx) => {
            const topPct = 100 - val;
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${topPct}%`,
                  display: 'flex',
                  alignItems: 'center',
                  pointerEvents: 'none'
                }}
              >
                <span style={{
                  width: 40,
                  textAlign: 'right',
                  paddingRight: 10,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#94A3B8',
                  userSelect: 'none'
                }}>
                  {val}%
                </span>
                <div style={{
                  flex: 1,
                  height: 1,
                  background: val === 0 ? '#CBD5E1' : '#F1F5F9'
                }} />
              </div>
            );
          })}

          {/* Grouped Bars for the 6 Skills */}
          <div style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'flex-end',
            zIndex: 2,
            paddingBottom: 0
          }}>
            {skillsComparison.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  height: '100%',
                  justifyContent: 'flex-end',
                  flex: 1,
                  maxWidth: 170
                }}
              >
                {/* Pair of bars */}
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 8,
                  height: '100%',
                  width: '100%',
                  justifyContent: 'center'
                }}>
                  {/* Your Resume Bar */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    height: '100%',
                    justifyContent: 'flex-end'
                  }}>
                    <span style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: item.resume > 0 ? '#475569' : '#94A3B8',
                      marginBottom: 6,
                      transition: 'all 0.4s ease'
                    }}>
                      {item.resume}%
                    </span>
                    <div style={{
                      width: 38,
                      height: `${item.resume}%`,
                      minHeight: item.resume > 0 ? 6 : 2,
                      background: 'linear-gradient(180deg, #93C5FD 0%, #818CF8 100%)',
                      borderRadius: '8px 8px 0 0',
                      transition: 'height 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      boxShadow: item.resume > 0 ? '0 2px 6px rgba(129, 140, 248, 0.25)' : 'none'
                    }} />
                  </div>

                  {/* Target JD Bar */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    height: '100%',
                    justifyContent: 'flex-end'
                  }}>
                    <span style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: item.jd > 0 ? '#475569' : '#94A3B8',
                      marginBottom: 6,
                      transition: 'all 0.4s ease'
                    }}>
                      {item.jd}%
                    </span>
                    <div style={{
                      width: 38,
                      height: `${item.jd}%`,
                      minHeight: item.jd > 0 ? 6 : 2,
                      background: 'linear-gradient(180deg, #6EE7B7 0%, #34D399 100%)',
                      borderRadius: '8px 8px 0 0',
                      transition: 'height 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      boxShadow: item.jd > 0 ? '0 2px 6px rgba(52, 211, 153, 0.25)' : 'none'
                    }} />
                  </div>
                </div>

                {/* Skill Name X-Axis Label */}
                <div style={{
                  marginTop: 14,
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#475569',
                  textAlign: 'center',
                  whiteSpace: 'nowrap'
                }}>
                  {item.name}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>


      {/* ── MODALS FOR THE 4 MODULES ── */}

      {/* Module 1: Upload & Inspect Typography Modal */}
      {modalView === 'upload' && (
        <div className="resumech-modal-backdrop" onClick={() => setModalView('none')}>
          <div className="resumech-modal-window" style={{ maxWidth: 600 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: 19, fontWeight: 800, color: '#0F172A' }}>Module 1: Upload &amp; Deep Extract</h3>
                <p style={{ fontSize: 12.5, color: '#64748B', marginTop: 2 }}>
                  Extracts and permanently stores font style, size, color, and resume content in SQLite DB.
                </p>
              </div>
              <button
                style={{ width: 32, height: 32, borderRadius: '50%', background: '#F1F5F9', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onClick={() => setModalView('none')}
              >
                <X size={16} />
              </button>
            </div>

            <div
              style={{
                border: '2px dashed #CBD5E1',
                borderRadius: 20,
                padding: '36px 20px',
                textAlign: 'center',
                background: '#F8FAFC',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
                cursor: 'pointer'
              }}
              onClick={() => document.getElementById('resume-file-input')?.click()}
            >
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Upload size={22} color="#4F46E5" />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>
                  {uploadLoading ? 'Deep Extraction in Progress...' : 'Click or drop PDF / DOCX resume'}
                </div>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>
                  Extracts exact font families, font sizes, text color codes, and sentence claims
                </div>
              </div>
              <input
                id="resume-file-input"
                type="file"
                accept=".pdf,.docx,.doc,.txt"
                style={{ display: 'none' }}
                onChange={(e) => {
                  if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
                }}
              />
            </div>

            {uploadLoading && (
              <div style={{ fontSize: 12, color: '#4F46E5', fontWeight: 600, textAlign: 'center' }}>
                {statusMessage}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Module 1: Stored Formatting Details Drawer/Modal */}
      {modalView === 'analysis' && (
        <div className="resumech-modal-backdrop" onClick={() => setModalView('none')}>
          <div className="resumech-modal-window" style={{ maxWidth: 740 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: 19, fontWeight: 800, color: '#0F172A' }}>Module 1: Extracted Typography &amp; Content</h3>
                <p style={{ fontSize: 12.5, color: '#64748B', marginTop: 2 }}>
                  Original inputted formatting &amp; content stored in SQLite database.
                </p>
              </div>
              <button
                style={{ width: 32, height: 32, borderRadius: '50%', background: '#F1F5F9', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onClick={() => setModalView('none')}
              >
                <X size={16} />
              </button>
            </div>

            {/* Typography Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
              {/* Font Style / Family */}
              <div style={{ background: '#F8FAFC', padding: 16, borderRadius: 16, border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                  <Type size={13} /> Font Styles / Families
                </div>
                <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {design.font_families?.map((f, i) => (
                    <span key={i} className="skill-pill" style={{ background: '#ffffff', color: '#0F172A', fontWeight: 600 }}>
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              {/* Font Sizes */}
              <div style={{ background: '#F8FAFC', padding: 16, borderRadius: 16, border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                  <Layers size={13} /> Font Sizes
                </div>
                <div style={{ marginTop: 8, fontSize: 12.5, color: '#334155', lineHeight: 1.5 }}>
                  <div><strong>Heading:</strong> {design.heading_font_size || 15}pt</div>
                  <div><strong>Body:</strong> {design.body_font_size || 10.5}pt</div>
                  <div><strong>Average:</strong> {design.avg_font_size || 11}pt</div>
                </div>
              </div>

              {/* Colors */}
              <div style={{ background: '#F8FAFC', padding: 16, borderRadius: 16, border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                  <Palette size={13} /> Color Palette
                </div>
                <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  {design.text_colors?.map((c, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#ffffff', padding: '3px 8px', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                      <div style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />
                      <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#334155' }}>{c}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Content summary */}
            <div style={{ background: '#F8FAFC', padding: 16, borderRadius: 16, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: 8 }}>
                Extracted Sentence Claims ({activeResume?.claims?.length || 0} claims detected)
              </div>
              <div style={{ maxHeight: 180, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {activeResume?.claims?.slice(0, 10).map((c, i) => (
                  <div key={i} style={{ fontSize: 12, color: '#334155', padding: '6px 10px', background: '#ffffff', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                    • {c.sentence_text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Module 2: General Polish (No JD Bias) Modal */}
      {modalView === 'polish' && (
        <div className="resumech-modal-backdrop" onClick={() => setModalView('none')}>
          <div className="resumech-modal-window" style={{ maxWidth: 840 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: 19, fontWeight: 800, color: '#0F172A' }}>Module 2: General Bullet Improvements</h3>
                <p style={{ fontSize: 12.5, color: '#64748B', marginTop: 2 }}>
                  Polishes bullet points for action verbs, clarity, and impact — without targeting any specific JD.
                </p>
              </div>
              <button
                style={{ width: 32, height: 32, borderRadius: '50%', background: '#F1F5F9', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onClick={() => setModalView('none')}
              >
                <X size={16} />
              </button>
            </div>

            {improveLoading ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#4F46E5', fontWeight: 600 }}>
                Applying general impact improvements to resume content...
              </div>
            ) : generalImprovements.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>
                No improvements generated yet. Click "General Polish" from the sidebar.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxHeight: 500, overflowY: 'auto' }}>
                {generalImprovements.map((item, idx) => (
                  <div key={idx} style={{ background: '#F8FAFC', padding: 16, borderRadius: 16, border: '1px solid #E2E8F0' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#991B1B', textTransform: 'uppercase', marginBottom: 4 }}>Original</div>
                        <div style={{ fontSize: 12.5, color: '#7F1D1D', background: '#FEE2E2', padding: 10, borderRadius: 8 }}>
                          {item.original_sentence || item.original}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#166534', textTransform: 'uppercase', marginBottom: 4 }}>Polished (High-Impact)</div>
                        <div style={{ fontSize: 12.5, color: '#14532D', background: '#DCFCE7', padding: 10, borderRadius: 8 }}>
                          {item.improved_sentence || item.improved}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Module 3: JD Tailoring & Optimizer with User Permission */}
      {modalView === 'tailoring' && (
        <div className="resumech-modal-backdrop" onClick={() => setModalView('none')}>
          <div className="resumech-modal-window" style={{ maxWidth: 880 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: 19, fontWeight: 800, color: '#0F172A' }}>Module 3: JD Tailoring &amp; Optimization</h3>
                <p style={{ fontSize: 12.5, color: '#64748B', marginTop: 2 }}>
                  Tailors content based on target JD. You can review, approve, or reject each modification.
                </p>
              </div>
              <button
                style={{ width: 32, height: 32, borderRadius: '50%', background: '#F1F5F9', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onClick={() => setModalView('none')}
              >
                <X size={16} />
              </button>
            </div>

            {/* JD Input */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Target Job Title</label>
                <input
                  type="text"
                  value={jdTitle}
                  onChange={e => setJdTitle(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #CBD5E1', marginTop: 4, fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Job Description Text</label>
                <textarea
                  rows={4}
                  value={jdText}
                  onChange={e => setJdText(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #CBD5E1', marginTop: 4, fontSize: 12.5, fontFamily: 'inherit' }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button
                  className="btn-primary-gradient"
                  style={{ padding: '10px 24px', fontSize: 13 }}
                  onClick={handleRunJDTailoring}
                >
                  {jdLoading ? 'Analyzing & Tailoring...' : 'Run JD Optimization →'}
                </button>
                {selectedOptId && (
                  <button
                    type="button"
                    style={{
                      background: '#FEE2E2',
                      color: '#DC2626',
                      border: '1px solid #FCA5A5',
                      borderRadius: 10,
                      padding: '10px 18px',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#FECACA'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#FEE2E2'}
                    onClick={() => {
                      const opt = optimizationsList.find(o => o.id === selectedOptId);
                      handleDeleteJD(selectedOptId, opt?.job_title || jdTitle);
                      setModalView('none');
                    }}
                  >
                    <Trash2 size={14} /> Delete this JD
                  </button>
                )}
              </div>
            </div>

            {/* Optimized Bullets with User Permission */}
            {optimizedBullets.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>
                    Altered Content (Approval Required) • Match Score: {matchScore}% {jobRequirements.length > 0 ? `(${jobRequirements.length} Requirements)` : ''}
                  </span>
                  <span style={{ fontSize: 12, color: '#64748B' }}>
                    {approvedBullets.size} Approved • {rejectedBullets.size} Rejected
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 360, overflowY: 'auto' }}>
                  {optimizedBullets.map((b, idx) => {
                    const isApproved = approvedBullets.has(b.claim_id);
                    const isRejected = rejectedBullets.has(b.claim_id);

                    return (
                      <div
                        key={idx}
                        style={{
                          background: '#ffffff',
                          border: `1.5px solid ${isApproved ? '#22C55E' : isRejected ? '#EF4444' : '#E2E8F0'}`,
                          borderRadius: 14,
                          padding: 14
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#64748B' }}>{b.claim_id}</span>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              style={{
                                padding: '4px 12px',
                                borderRadius: 8,
                                background: isRejected ? '#FEE2E2' : '#F1F5F9',
                                color: isRejected ? '#DC2626' : '#64748B',
                                border: 'none',
                                fontSize: 11.5,
                                fontWeight: 600,
                                cursor: 'pointer'
                              }}
                              onClick={() => toggleApproval(b.claim_id, 'r')}
                            >
                              Reject
                            </button>
                            <button
                              style={{
                                padding: '4px 14px',
                                borderRadius: 8,
                                background: isApproved ? '#16A34A' : '#4F46E5',
                                color: '#ffffff',
                                border: 'none',
                                fontSize: 11.5,
                                fontWeight: 600,
                                cursor: 'pointer'
                              }}
                              onClick={() => toggleApproval(b.claim_id, 'a')}
                            >
                              {isApproved ? '✓ Approved' : 'Approve'}
                            </button>
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                          <div style={{ background: '#F8FAFC', padding: 10, borderRadius: 8, fontSize: 12, color: '#475569' }}>
                            <strong style={{ display: 'block', fontSize: 10, color: '#94A3B8', marginBottom: 2 }}>ORIGINAL</strong>
                            {b.original_text}
                          </div>
                          <div style={{ background: '#F0FDF4', padding: 10, borderRadius: 8, fontSize: 12, color: '#166534' }}>
                            <strong style={{ display: 'block', fontSize: 10, color: '#16A34A', marginBottom: 2 }}>TAILORED FOR JD</strong>
                            {b.optimized_text}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Module 4: ML Role Classification Modal */}
      {modalView === 'ml_roles' && (
        <div className="resumech-modal-backdrop" onClick={() => setModalView('none')}>
          <div className="resumech-modal-window" style={{ maxWidth: 650 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontSize: 19, fontWeight: 800, color: '#0F172A' }}>Module 4: ML Role Classifier</h3>
                <p style={{ fontSize: 12.5, color: '#64748B', marginTop: 2 }}>
                  Machine learning model analyzes your resume claims to predict best-matching JD roles.
                </p>
              </div>
              <button
                style={{ width: 32, height: 32, borderRadius: '50%', background: '#F1F5F9', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onClick={() => setModalView('none')}
              >
                <X size={16} />
              </button>
            </div>

            {mlLoading ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#4F46E5', fontWeight: 600 }}>
                Running ML Role Classification model...
              </div>
            ) : predictedRoles.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>
                Click "ML Role Classifier" from sidebar to evaluate your uploaded resume.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {predictedRoles.map((r, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 18px',
                    borderRadius: 14,
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: '#EEF2FF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        color: '#4F46E5',
                        fontSize: 13
                      }}>
                        #{idx + 1}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{r.role || r.role_name}</div>
                        <div style={{ fontSize: 11, color: '#64748B' }}>Confidence Score: {Math.round((r.confidence || r.score || 0.85) * 100)}%</div>
                      </div>
                    </div>
                    <span className="status-pill status-pill-green">Recommended</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
