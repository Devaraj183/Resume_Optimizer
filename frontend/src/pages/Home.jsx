import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  FileText,
  ShieldCheck,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Check,
  Copy,
  FileSearch,
  Briefcase,
  X,
  Plus
} from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  // Scroll state for sticky navbar blur effect
  const [isScrolled, setIsScrolled] = useState(false);

  // Interactive Live Mockup state
  const [activeRoleKey, setActiveRoleKey] = useState('fullstack');
  const [approvedBullets, setApprovedBullets] = useState({ 1: true });
  const [copiedBulletId, setCopiedBulletId] = useState(null);

  // Before/After comparison active tab
  const [comparisonTab, setComparisonTab] = useState(0);

  // FAQ accordion state
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Realistic mock data for the interactive product showcase
  const mockRoles = {
    fullstack: {
      title: 'Senior Full-Stack Engineer',
      badge: 'Tier 1 Tech',
      matchScore: 94,
      readabilityScore: 96,
      layoutRank: 92,
      matchedSkills: ['React 18', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'REST APIs', 'AWS'],
      missingSkills: ['Kubernetes', 'GraphQL'],
      originalBullet: 'Worked on web applications and added features using React and Node.js for customers.',
      optimizedBullet: 'Architected & scaled responsive client-facing web applications using React 18, TypeScript, and Node.js, slashing page load latency by 42% for 280,000+ monthly active users.',
      evidenceBasis: 'Grounded in verified project claims: React, TypeScript, latency optimization, customer scale.',
      metricGain: '+42% Latency Boost'
    },
    ml: {
      title: 'Machine Learning Engineer',
      badge: 'Applied AI',
      matchScore: 89,
      readabilityScore: 94,
      layoutRank: 95,
      matchedSkills: ['Python', 'PyTorch', 'Transformers', 'FastAPI', 'SQL', 'Data Pipelines'],
      missingSkills: ['Distributed Training', 'MLflow'],
      originalBullet: 'Built machine learning classification models and deployed them with Python.',
      optimizedBullet: 'Engineered NLP transformer classification pipelines with PyTorch and FastAPI, improving classification F1-score from 0.74 to 0.89 across 1.2M document samples in production.',
      evidenceBasis: 'Grounded in verified project claims: PyTorch model development, FastAPI microservices, production metrics.',
      metricGain: '0.74 → 0.89 F1 Score'
    },
    pm: {
      title: 'Technical Product Lead',
      badge: 'B2B Enterprise',
      matchScore: 82,
      readabilityScore: 91,
      layoutRank: 89,
      matchedSkills: ['Agile Roadmap', 'System Architecture', 'SQL', 'User Research', 'Sprint Delivery'],
      missingSkills: ['GTM Strategy', 'Mixpanel Analytics'],
      originalBullet: 'Led sprint planning and wrote user stories for engineering team to release new analytics.',
      optimizedBullet: 'Spearheaded cross-functional agile squad of 8 engineers and UX designers to deliver enterprise analytics suite, driving a 34% increase in daily active user engagement within 90 days.',
      evidenceBasis: 'Grounded in verified project claims: Agile team leadership, dashboard milestone, user adoption.',
      metricGain: '+34% DAU Growth'
    }
  };

  const currentRole = mockRoles[activeRoleKey];

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedBulletId(id);
    setTimeout(() => setCopiedBulletId(null), 2000);
  };

  const toggleApproval = (id) => {
    setApprovedBullets(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // Human Before & After comparison cases
  const transformationCases = [
    {
      role: 'Backend & Cloud Engineer',
      original: 'Responsible for maintaining backend APIs and fixing bugs when reported by QA.',
      optimized: 'Engineered high-throughput REST APIs in Go and Spring Boot handling 3.4M daily transactions, reducing p99 latency by 38% through Redis caching & database connection pooling.',
      critique: 'Passive verb "Responsible for" swapped with decisive action verb "Engineered". Added concrete scale (3.4M daily) and quantifiable metric (38% p99 reduction).'
    },
    {
      role: 'Frontend / UI Engineer',
      original: 'Helped design and develop new responsive web pages for ecommerce site.',
      optimized: 'Architected modular design system in React & Tailwind CSS adopted across 14 enterprise workflows, accelerating frontend feature deployment cycles by 3.2x.',
      critique: 'Vague participation "Helped design" replaced with high-ownership "Architected". Framed around team velocity and company-wide adoption.'
    },
    {
      role: 'Data Scientist',
      original: 'Did data analysis on customer churn and reported findings to management.',
      optimized: 'Built predictive XGBoost churn model analyzing 450k+ user events, identifying key attrition drivers and helping save an estimated $420k in annual recurring revenue.',
      critique: 'Generic "Did data analysis" converted into business-critical revenue impact ($420k ARR saved) with exact modeling framework.'
    }
  ];

  const faqs = [
    {
      q: 'Why do generic AI resume builders fail job seekers?',
      a: 'Most AI tools wrap a generic LLM prompt that hallucinates metrics, invents company accomplishments you never had, and loads your bullets with overused clichés like "spearheaded synergistic paradigms". When recruiters ask technical questions in interviews, candidate credibility collapses. ResuMech uses an Evidence Graph Engine that only enhances verified facts from your actual background.'
    },
    {
      q: 'How does the Multi-JD attachment feature work?',
      a: 'Job seekers rarely apply to only one title. ResuMech lets you attach multiple target Job Descriptions (e.g., Full-Stack Lead, Backend Engineer, Platform Specialist) to a single uploaded resume. You can switch between roles with one click to see individual match scores, skill gap breakdowns, and tailored bullets for each opportunity.'
    },
    {
      q: 'Do I have full control over accepting or rejecting changes?',
      a: 'Always. ResuMech never alters your resume behind your back. Every single suggested revision is presented in a side-by-side diff with clear Approve and Reject controls. You only accept words you are 100% confident speaking to in an interview.'
    },
    {
      q: 'What visual and typography intelligence does ResuMech inspect?',
      a: 'Applicant Tracking Systems often reject resumes not because of content, but because of improper font embedding, broken line heights, low contrast, or multi-column layout glitches. ResuMech analyzes true PDF/DOCX typography metrics, ensuring your resume reads cleanly for both machine ATS parsers and human hiring managers.'
    },
    {
      q: 'Is my resume and private career data secure?',
      a: 'Yes. Your uploaded files, extracted claims, and tailored optimizations are securely stored in your dedicated MySQL database instance with strict relational boundaries. You can delete individual JDs or your entire account data at any time with one click.'
    }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      overflowX: 'hidden',
      background: '#FAFAFB',
      color: '#18181B',
      fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale'
    }}>
      {/* ── CUSTOM INLINE STYLES FOR REFINED CRAFTSMANSHIP ── */}
      <style>{`
        ::selection {
          background: #D1FAE5;
          color: #064E3B;
        }

        .hero-headline {
          font-feature-settings: 'cv02', 'cv03', 'cv04', 'cv11';
          letter-spacing: -0.035em;
          line-height: 1.08;
        }

        .btn-primary-dark {
          background: #18181B;
          color: #FFFFFF;
          font-weight: 700;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 1px 2px rgba(24, 24, 27, 0.08), 0 4px 12px rgba(24, 24, 27, 0.12);
        }
        .btn-primary-dark:hover {
          background: #27272A;
          transform: translateY(-1.5px);
          box-shadow: 0 4px 16px rgba(24, 24, 27, 0.2);
        }

        .btn-secondary-light {
          background: #FFFFFF;
          color: #3F3F46;
          border: 1px solid #E4E4E7;
          font-weight: 700;
          transition: all 0.15s ease;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
        }
        .btn-secondary-light:hover {
          background: #F4F4F5;
          color: #18181B;
          border-color: #D4D4D8;
          transform: translateY(-1px);
        }

        .card-elevated {
          background: #FFFFFF;
          border: 1px solid #E4E4E7;
          box-shadow: 0 1px 3px rgba(24, 24, 27, 0.03), 0 8px 24px -4px rgba(24, 24, 27, 0.05);
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .card-elevated:hover {
          border-color: #D4D4D8;
          box-shadow: 0 4px 12px rgba(24, 24, 27, 0.04), 0 16px 36px -6px rgba(24, 24, 27, 0.08);
          transform: translateY(-2px);
        }

        .bento-card {
          background: #FFFFFF;
          border: 1px solid #E4E4E7;
          border-radius: 14px;
          padding: 28px;
          box-shadow: 0 1px 3px rgba(24, 24, 27, 0.03), 0 10px 30px -10px rgba(24, 24, 27, 0.05);
          transition: all 0.2s ease;
        }
        .bento-card:hover {
          border-color: #D4D4D8;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(24, 24, 27, 0.04), 0 16px 40px -10px rgba(24, 24, 27, 0.08);
        }
      `}</style>

      {/* ── TOP STICKY NAVBAR ─────────────────────────────────────────── */}
      <header style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        zIndex: 100,
        transition: 'all 0.25s ease',
        padding: isScrolled ? '12px 24px' : '18px 32px',
        background: isScrolled ? 'rgba(255, 255, 255, 0.88)' : 'transparent',
        backdropFilter: isScrolled ? 'blur(16px)' : 'none',
        borderBottom: isScrolled ? '1px solid #E4E4E7' : '1px solid transparent',
        boxSizing: 'border-box'
      }}>
        <div style={{
          maxWidth: 1240,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          {/* Logo Mark */}
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer'
            }}
          >
            <div style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: '#18181B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(24, 24, 27, 0.15)'
            }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path d="M12 3L3 20H8.5L12 12.5L15.5 20H21L12 3Z" fill="#10B981" />
              </svg>
            </div>
            <span style={{ fontSize: 18, fontWeight: 900, color: '#18181B', letterSpacing: '-0.03em' }}>
              ResuMech
            </span>
          </div>

          {/* Nav Links */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 32
          }}>
            <button
              onClick={() => scrollTo('live-preview')}
              style={{ background: 'transparent', border: 'none', color: '#71717A', fontSize: 13.5, fontWeight: 600, cursor: 'pointer', transition: 'color 0.15s ease' }}
              onMouseEnter={e => e.currentTarget.style.color = '#18181B'}
              onMouseLeave={e => e.currentTarget.style.color = '#71717A'}
            >
              Live Demo
            </button>
            <button
              onClick={() => scrollTo('workflow')}
              style={{ background: 'transparent', border: 'none', color: '#71717A', fontSize: 13.5, fontWeight: 600, cursor: 'pointer', transition: 'color 0.15s ease' }}
              onMouseEnter={e => e.currentTarget.style.color = '#18181B'}
              onMouseLeave={e => e.currentTarget.style.color = '#71717A'}
            >
              How It Works
            </button>
            <button
              onClick={() => scrollTo('features')}
              style={{ background: 'transparent', border: 'none', color: '#71717A', fontSize: 13.5, fontWeight: 600, cursor: 'pointer', transition: 'color 0.15s ease' }}
              onMouseEnter={e => e.currentTarget.style.color = '#18181B'}
              onMouseLeave={e => e.currentTarget.style.color = '#71717A'}
            >
              Features
            </button>
            <button
              onClick={() => scrollTo('transformations')}
              style={{ background: 'transparent', border: 'none', color: '#71717A', fontSize: 13.5, fontWeight: 600, cursor: 'pointer', transition: 'color 0.15s ease' }}
              onMouseEnter={e => e.currentTarget.style.color = '#18181B'}
              onMouseLeave={e => e.currentTarget.style.color = '#71717A'}
            >
              Before &amp; After
            </button>
            <button
              onClick={() => scrollTo('faq')}
              style={{ background: 'transparent', border: 'none', color: '#71717A', fontSize: 13.5, fontWeight: 600, cursor: 'pointer', transition: 'color 0.15s ease' }}
              onMouseEnter={e => e.currentTarget.style.color = '#18181B'}
              onMouseLeave={e => e.currentTarget.style.color = '#71717A'}
            >
              FAQ
            </button>
          </div>

          {/* Right Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              onClick={() => navigate('/login')}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#52525B',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                padding: '8px 14px',
                borderRadius: 8,
                transition: 'color 0.15s ease'
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#18181B'}
              onMouseLeave={e => e.currentTarget.style.color = '#52525B'}
            >
              Sign In
            </button>

            <button
              className="btn-primary-dark"
              onClick={() => navigate('/dashboard')}
              style={{
                border: 'none',
                borderRadius: 8,
                padding: '9px 18px',
                fontSize: 13,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              Open Dashboard <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </header>

      {/* ── SECTION 1: HERO VIEWPORT (EDITORIAL & MODERN) ──────────────── */}
      <section style={{
        paddingTop: 130,
        paddingBottom: 60,
        maxWidth: 1240,
        margin: '0 auto',
        paddingLeft: 24,
        paddingRight: 24,
        textAlign: 'center'
      }}>
        {/* Humanized Release Label (No bubble pill!) */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          background: '#FFFFFF',
          border: '1px solid #E4E4E7',
          borderRadius: 8,
          padding: '6px 14px',
          boxShadow: '0 1px 2px rgba(24, 24, 27, 0.04)',
          marginBottom: 24,
          fontSize: 13,
          color: '#3F3F46'
        }}>
          <span style={{
            fontSize: 10.5,
            fontWeight: 800,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#FFFFFF',
            background: '#18181B',
            padding: '2px 7px',
            borderRadius: 5
          }}>
            v3.2
          </span>
          <span style={{ fontWeight: 600, color: '#18181B' }}>
            Multi-JD Parallel Engine
          </span>
          <span style={{ color: '#D4D4D8' }}>/</span>
          <span style={{ color: '#059669', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10B981' }} />
            Grounded Intelligence
          </span>
        </div>

        {/* Hero Headline */}
        <h1 className="hero-headline" style={{
          fontSize: 'clamp(40px, 5.2vw, 70px)',
          fontWeight: 900,
          color: '#18181B',
          maxWidth: 960,
          margin: '0 auto'
        }}>
          Your resume, tailored for every role.<br />
          <span style={{
            background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Grounded in facts, not AI fiction.
          </span>
        </h1>

        {/* Human Subtitle */}
        <p style={{
          fontSize: 'clamp(15px, 1.35vw, 18px)',
          fontWeight: 450,
          color: '#52525B',
          maxWidth: 720,
          lineHeight: 1.6,
          margin: '22px auto 36px'
        }}>
          Attach multiple target job descriptions to one resume. ResuMech inspects your true document typography, discovers semantic keyword gaps, and crafts impactful bullet points you review and approve.
        </p>

        {/* Primary CTA Row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          flexWrap: 'wrap',
          marginBottom: 44
        }}>
          <button
            className="btn-primary-dark"
            onClick={() => navigate('/dashboard')}
            style={{
              borderRadius: 10,
              padding: '12px 28px',
              fontSize: 14.5,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}
          >
            Launch Live Dashboard <ArrowRight size={16} strokeWidth={2.4} />
          </button>

          <button
            className="btn-secondary-light"
            onClick={() => scrollTo('live-preview')}
            style={{
              borderRadius: 10,
              padding: '12px 24px',
              fontSize: 14.5,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}
          >
            Explore Live Workspace Below ↓
          </button>
        </div>

        {/* Human Trust Metrics */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 40,
          flexWrap: 'wrap',
          paddingTop: 16,
          paddingBottom: 24,
          borderTop: '1px solid #E4E4E7',
          maxWidth: 820,
          margin: '0 auto'
        }}>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#18181B', letterSpacing: '-0.02em' }}>98.4%</div>
            <div style={{ fontSize: 12, color: '#71717A', fontWeight: 600 }}>ATS Keyword Precision</div>
          </div>
          <div style={{ width: 1, height: 32, background: '#E4E4E7' }} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', letterSpacing: '-0.02em' }}>0%</div>
            <div style={{ fontSize: 12, color: '#71717A', fontWeight: 600 }}>Fabricated Hallucinations</div>
          </div>
          <div style={{ width: 1, height: 32, background: '#E4E4E7' }} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#059669', letterSpacing: '-0.02em' }}>Multi-JD</div>
            <div style={{ fontSize: 12, color: '#71717A', fontWeight: 600 }}>Parallel Role Switching</div>
          </div>
          <div style={{ width: 1, height: 32, background: '#E4E4E7' }} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#18181B', letterSpacing: '-0.02em' }}>100%</div>
            <div style={{ fontSize: 12, color: '#71717A', fontWeight: 600 }}>Candidate Approval Control</div>
          </div>
        </div>
      </section>

      {/* ── SECTION 2: INTERACTIVE LIVE WORKSPACE PREVIEW ─────────────── */}
      <section id="live-preview" style={{
        padding: '50px 24px 80px',
        maxWidth: 1240,
        margin: '0 auto'
      }}>
        {/* Section Lead */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            fontSize: 12,
            fontWeight: 700,
            color: '#059669',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: 6
          }}>
            Interactive Product Preview
          </div>
          <h2 style={{ fontSize: 'clamp(26px, 3.4vw, 38px)', fontWeight: 900, color: '#18181B', letterSpacing: '-0.02em', marginTop: 4 }}>
            See How ResuMech Adapts One Resume to Multiple JDs
          </h2>
          <p style={{ fontSize: 15, color: '#71717A', maxWidth: 640, margin: '8px auto 0' }}>
            Click between target roles below to watch the live match score, keyword breakdown, and grounded bullet rewrites calibrate instantly.
          </p>
        </div>

        {/* Real App Window Mockup */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: 16,
          border: '1px solid #D4D4D8',
          boxShadow: '0 20px 50px -10px rgba(24, 24, 27, 0.08), 0 1px 3px rgba(0, 0, 0, 0.03)',
          overflow: 'hidden'
        }}>
          {/* macOS-Style Window Header */}
          <div style={{
            background: '#F4F4F5',
            padding: '12px 20px',
            borderBottom: '1px solid #E4E4E7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#EF4444' }} />
              <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#F59E0B' }} />
              <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#10B981' }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#71717A', marginLeft: 12 }}>
                ResuMech Workspace — Devaraj_Resume.pdf
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: '#059669', fontWeight: 600 }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10B981' }} />
              Database Synchronized
            </div>
          </div>

          {/* Inner App Content Container */}
          <div style={{ padding: '28px' }}>
            {/* ── Active Attached Resume & Multi-JD Switcher Bar ── */}
            <div style={{
              background: '#FAFAFB',
              borderRadius: 12,
              padding: '16px 20px',
              border: '1px solid #E4E4E7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
              marginBottom: 24
            }}>
              {/* Left: Attached File */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 38,
                  height: 38,
                  borderRadius: 8,
                  background: '#ECFDF5',
                  color: '#059669',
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
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#18181B', marginTop: 1 }}>
                    Devaraj_Resume.pdf
                  </div>
                </div>
              </div>

              {/* Right: Target Roles Segmented Switcher (No bubble pills!) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#71717A', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Briefcase size={14} color="#71717A" /> Target Roles (3):
                </span>

                {Object.keys(mockRoles).map(key => {
                  const role = mockRoles[key];
                  const isSelected = activeRoleKey === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setActiveRoleKey(key)}
                      style={{
                        background: isSelected ? '#18181B' : '#FFFFFF',
                        color: isSelected ? '#FFFFFF' : '#3F3F46',
                        border: isSelected ? '1px solid #18181B' : '1px solid #D4D4D8',
                        borderRadius: 8,
                        padding: '6px 12px',
                        fontSize: 12.5,
                        fontWeight: isSelected ? 700 : 500,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        transition: 'all 0.15s ease',
                        boxShadow: isSelected ? '0 1px 3px rgba(24, 24, 27, 0.12)' : 'none'
                      }}
                    >
                      <span>{role.title}</span>
                      <span style={{
                        background: isSelected ? '#059669' : '#F4F4F5',
                        color: isSelected ? '#FFFFFF' : '#18181B',
                        padding: '1.5px 6px',
                        borderRadius: 4,
                        fontSize: 11,
                        fontWeight: 700
                      }}>
                        {role.matchScore}%
                      </span>
                    </button>
                  );
                })}

                <button
                  onClick={() => navigate('/dashboard')}
                  style={{
                    background: '#FFFFFF',
                    color: '#059669',
                    border: '1px dashed #A7F3D0',
                    borderRadius: 8,
                    padding: '6px 12px',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#ECFDF5'}
                  onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
                >
                  <Plus size={13} /> Add JD
                </button>
              </div>
            </div>

            {/* ── Workspace 2-Column Grid ── */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1.6fr',
              gap: 24
            }}>
              {/* Left Column: Metrics & Skill Breakdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Metric Summary Card */}
                <div style={{
                  background: '#FFFFFF',
                  borderRadius: 12,
                  padding: 20,
                  border: '1px solid #E4E4E7'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#71717A' }}>Target ATS Match</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#059669', background: '#ECFDF5', padding: '2px 8px', borderRadius: 4, border: '1px solid #A7F3D0' }}>
                      {currentRole.badge}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 12 }}>
                    <span style={{ fontSize: 44, fontWeight: 900, color: '#18181B', lineHeight: 1 }}>
                      {currentRole.matchScore}%
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#10B981' }}>
                      Strong Alignment
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 18, paddingTop: 14, borderTop: '1px solid #F4F4F5' }}>
                    <div>
                      <span style={{ fontSize: 11, color: '#71717A' }}>Readability Grade</span>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#18181B', marginTop: 2 }}>
                        {currentRole.readabilityScore}% (Clean)
                      </div>
                    </div>
                    <div>
                      <span style={{ fontSize: 11, color: '#71717A' }}>Visual Layout</span>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#18181B', marginTop: 2 }}>
                        {currentRole.layoutRank}% (Standard)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Skill Coverage Analysis */}
                <div style={{
                  background: '#FFFFFF',
                  borderRadius: 12,
                  padding: 20,
                  border: '1px solid #E4E4E7'
                }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#18181B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Semantic Skill Breakdown
                  </span>

                  <div style={{ marginTop: 12 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#059669', display: 'block', marginBottom: 6 }}>
                      ✓ Verified Skills Present ({currentRole.matchedSkills.length})
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {currentRole.matchedSkills.map(s => (
                        <span key={s} style={{ fontSize: 11, background: '#ECFDF5', color: '#065F46', border: '1px solid #A7F3D0', padding: '3px 8px', borderRadius: 4, fontWeight: 600 }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#D97706', display: 'block', marginBottom: 6 }}>
                      ⚠ Recommended Role Additions
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                      {currentRole.missingSkills.map(s => (
                        <span key={s} style={{ fontSize: 11, background: '#FFFBEB', color: '#92400E', border: '1px solid #FDE68A', padding: '3px 8px', borderRadius: 4, fontWeight: 600 }}>
                          + {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Grounded Bullet Point Alteration Card */}
              <div style={{
                background: '#FFFFFF',
                borderRadius: 12,
                padding: 24,
                border: '1px solid #E4E4E7',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <div>
                      <span style={{ fontSize: 11, fontWeight: 800, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Evidence-Grounded Optimizer
                      </span>
                      <h4 style={{ fontSize: 17, fontWeight: 800, color: '#18181B', marginTop: 2 }}>
                        Live Bullet Point Alteration
                      </h4>
                    </div>
                    <span style={{ fontSize: 11, background: '#ECFDF5', color: '#059669', fontWeight: 800, padding: '3px 8px', borderRadius: 4, border: '1px solid #A7F3D0' }}>
                      {currentRole.metricGain}
                    </span>
                  </div>

                  {/* Original Bullet */}
                  <div style={{
                    background: '#FEF2F2',
                    border: '1px solid #FEE2E2',
                    borderRadius: 8,
                    padding: '12px 16px',
                    marginBottom: 14
                  }}>
                    <span style={{ fontSize: 10.5, fontWeight: 800, color: '#DC2626', textTransform: 'uppercase', display: 'block', marginBottom: 4 }}>
                      Original Draft in Resume
                    </span>
                    <p style={{ fontSize: 13, color: '#52525B', margin: 0, fontStyle: 'italic', lineHeight: 1.5 }}>
                      "{currentRole.originalBullet}"
                    </p>
                  </div>

                  {/* Optimized Bullet */}
                  <div style={{
                    background: '#F0FDF4',
                    border: '1.5px solid #86EFAC',
                    borderRadius: 10,
                    padding: '16px',
                    boxShadow: '0 2px 10px rgba(16, 185, 129, 0.08)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: '#166534', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 5 }}>
                        <CheckCircle2 size={13} color="#16A34A" /> ResuMech Grounded Enhancement
                      </span>
                      <button
                        onClick={() => handleCopy(currentRole.optimizedBullet, 1)}
                        style={{
                          background: '#FFFFFF',
                          border: '1px solid #BBF7D0',
                          borderRadius: 6,
                          padding: '3px 8px',
                          fontSize: 11,
                          fontWeight: 700,
                          color: '#166534',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        {copiedBulletId === 1 ? <Check size={11} /> : <Copy size={11} />}
                        {copiedBulletId === 1 ? 'Copied' : 'Copy'}
                      </button>
                    </div>

                    <p style={{ fontSize: 14, color: '#18181B', fontWeight: 600, lineHeight: 1.55, margin: '8px 0 0' }}>
                      "{currentRole.optimizedBullet}"
                    </p>

                    <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid #DCFCE7', fontSize: 11, color: '#166534' }}>
                      <strong>Evidence:</strong> {currentRole.evidenceBasis}
                    </div>
                  </div>
                </div>

                {/* Candidate Control Actions */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 18,
                  marginTop: 18,
                  borderTop: '1px solid #F4F4F5'
                }}>
                  <span style={{ fontSize: 12, color: '#71717A' }}>
                    Candidate Approval Authority:
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => toggleApproval(1)}
                      style={{
                        background: approvedBullets[1] ? '#10B981' : '#F4F4F5',
                        color: approvedBullets[1] ? '#FFFFFF' : '#52525B',
                        border: 'none',
                        borderRadius: 6,
                        padding: '7px 16px',
                        fontSize: 12,
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <Check size={13} strokeWidth={2.5} />
                      {approvedBullets[1] ? 'Approved for Resume' : 'Approve Bullet'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: THE BENTO GRID (PRODUCT CAPABILITIES) ──────────── */}
      <section id="features" style={{
        padding: '80px 24px',
        maxWidth: 1240,
        margin: '0 auto'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{
            fontSize: 12,
            fontWeight: 700,
            color: '#059669',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: 6
          }}>
            Built for Serious Career Moves
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 42px)', fontWeight: 900, color: '#18181B', letterSpacing: '-0.02em', marginTop: 4 }}>
            Engineered Beyond Generic LLM Prompts
          </h2>
          <p style={{ fontSize: 15.5, color: '#71717A', maxWidth: 640, margin: '8px auto 0' }}>
            A disciplined architecture dedicated to precision document inspection, verified claim extraction, and ATS compliance.
          </p>
        </div>

        {/* Bento Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(12, 1fr)',
          gap: 20
        }}>
          {/* Card 1: Multi-JD Parallel Workspace (Col 7) */}
          <div className="bento-card" style={{ gridColumn: 'span 7' }}>
            <div style={{
              width: 38,
              height: 38,
              borderRadius: 8,
              background: '#ECFDF5',
              color: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16
            }}>
              <Briefcase size={20} />
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: '#18181B', marginBottom: 8 }}>
              Multi-JD Parallel Attachment Workspace
            </h3>
            <p style={{ fontSize: 14, color: '#52525B', lineHeight: 1.6, maxWidth: 540 }}>
              Never juggle 20 different resume Word docs. Attach target JDs for SWE, Tech Lead, and Solutions Architect to the same candidate profile. Switch roles instantly to see tailored keyword scores, and delete obsolete JDs with one click.
            </p>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 20,
              background: '#FAFAFB',
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #E4E4E7',
              width: 'fit-content'
            }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#18181B' }}>Active JDs:</span>
              <span style={{ background: '#18181B', color: '#FFFFFF', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 700 }}>Full-Stack (94%)</span>
              <span style={{ background: '#E4E4E7', color: '#3F3F46', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600 }}>ML Engineer (89%)</span>
              <span style={{ background: '#E4E4E7', color: '#3F3F46', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 600 }}>Tech PM (82%)</span>
            </div>
          </div>

          {/* Card 2: Grounded Truth Optimizer (Col 5) */}
          <div className="bento-card" style={{ gridColumn: 'span 5' }}>
            <div style={{
              width: 38,
              height: 38,
              borderRadius: 8,
              background: '#ECFDF5',
              color: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16
            }}>
              <ShieldCheck size={20} />
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: '#18181B', marginBottom: 8 }}>
              Evidence-Grounded Guarantee
            </h3>
            <p style={{ fontSize: 14, color: '#52525B', lineHeight: 1.6 }}>
              Zero hallucinated metrics. If your resume does not verify you worked with Kafka, ResuMech will never invent a fake Kafka claim that fails interview questions.
            </p>
            <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#059669', fontWeight: 700 }}>
              <CheckCircle2 size={16} /> 100% Fact-Checked to Candidate History
            </div>
          </div>

          {/* Card 3: Deep Typography & Visual Layout Audit (Col 5) */}
          <div className="bento-card" style={{ gridColumn: 'span 5' }}>
            <div style={{
              width: 38,
              height: 38,
              borderRadius: 8,
              background: '#F4F4F5',
              color: '#18181B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16
            }}>
              <FileSearch size={20} />
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: '#18181B', marginBottom: 8 }}>
              Deep Typography &amp; Layout Inspection
            </h3>
            <p style={{ fontSize: 14, color: '#52525B', lineHeight: 1.6 }}>
              PyMuPDF extraction audits font family consistency, point sizing, line height ratios, color contrast, and ATS parseability to eliminate automated parsing rejections.
            </p>
            <div style={{ marginTop: 18, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['Inter / Helvetica Audit', 'Point Size Hierarchy', 'Bounding Box Layout'].map(t => (
                <span key={t} style={{ fontSize: 11, background: '#FAFAFB', border: '1px solid #E4E4E7', padding: '3px 8px', borderRadius: 4, color: '#52525B', fontWeight: 600 }}>
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Card 4: Full Relational Persistence & MySQL Storage (Col 7) */}
          <div className="bento-card" style={{ gridColumn: 'span 7' }}>
            <div style={{
              width: 38,
              height: 38,
              borderRadius: 8,
              background: '#FEF3C7',
              color: '#D97706',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 16
            }}>
              <BarChart3 size={20} />
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: '#18181B', marginBottom: 8 }}>
              Enterprise Relational Storage (MySQL 8.0)
            </h3>
            <p style={{ fontSize: 14, color: '#52525B', lineHeight: 1.6 }}>
              Every calculation, uploaded PDF text chunk, target JD, approved bullet, and historical match rating is stored in a clean normalized relational database schema. Your progress is saved permanently across sessions.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 18 }}>
              <div style={{ background: '#FAFAFB', padding: '8px 12px', borderRadius: 6, border: '1px solid #E4E4E7' }}>
                <div style={{ fontSize: 11, color: '#71717A' }}>Schema</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#18181B' }}>optimizations_db</div>
              </div>
              <div style={{ background: '#FAFAFB', padding: '8px 12px', borderRadius: 6, border: '1px solid #E4E4E7' }}>
                <div style={{ fontSize: 11, color: '#71717A' }}>Audit Log</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#18181B' }}>claims_history</div>
              </div>
              <div style={{ background: '#FAFAFB', padding: '8px 12px', borderRadius: 6, border: '1px solid #E4E4E7' }}>
                <div style={{ fontSize: 11, color: '#71717A' }}>Security</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#18181B' }}>JWT Auth 8080</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 4: 4-STEP WORKFLOW TIMELINE ───────────────────────── */}
      <section id="workflow" style={{
        padding: '80px 24px',
        maxWidth: 1240,
        margin: '0 auto'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 54 }}>
          <div style={{
            fontSize: 12,
            fontWeight: 700,
            color: '#059669',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: 6
          }}>
            Transparent Methodology
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 42px)', fontWeight: 900, color: '#18181B', letterSpacing: '-0.02em', marginTop: 4 }}>
            How Your Resume Transforms
          </h2>
          <p style={{ fontSize: 15.5, color: '#71717A', maxWidth: 600, margin: '8px auto 0' }}>
            From raw PDF file to high-converting tailored candidate profile in four clear steps.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 20
        }}>
          {/* Step 1 */}
          <div className="card-elevated" style={{ borderRadius: 12, padding: 24 }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              padding: '3px 8px',
              borderRadius: 4,
              fontSize: 11,
              fontWeight: 800,
              color: '#059669',
              letterSpacing: '0.04em'
            }}>
              STEP 01
            </div>
            <h4 style={{ fontSize: 17, fontWeight: 800, color: '#18181B', marginTop: 16, marginBottom: 8 }}>
              Upload &amp; Extract
            </h4>
            <p style={{ fontSize: 13.5, color: '#71717A', lineHeight: 1.6 }}>
              Drop your PDF or DOCX file. Our deep parser disassembles text, visual fonts, bounding box positions, and individual sentence claims into structured records.
            </p>
          </div>

          {/* Step 2 */}
          <div className="card-elevated" style={{ borderRadius: 12, padding: 24 }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              padding: '3px 8px',
              borderRadius: 4,
              fontSize: 11,
              fontWeight: 800,
              color: '#059669',
              letterSpacing: '0.04em'
            }}>
              STEP 02
            </div>
            <h4 style={{ fontSize: 17, fontWeight: 800, color: '#18181B', marginTop: 16, marginBottom: 8 }}>
              Target Role Ingestion
            </h4>
            <p style={{ fontSize: 13.5, color: '#71717A', lineHeight: 1.6 }}>
              Paste job descriptions for your target opportunities. The NLP ontology engine extracts hard skills, expected years of experience, and essential prerequisites.
            </p>
          </div>

          {/* Step 3 */}
          <div className="card-elevated" style={{ borderRadius: 12, padding: 24 }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              padding: '3px 8px',
              borderRadius: 4,
              fontSize: 11,
              fontWeight: 800,
              color: '#059669',
              letterSpacing: '0.04em'
            }}>
              STEP 03
            </div>
            <h4 style={{ fontSize: 17, fontWeight: 800, color: '#18181B', marginTop: 16, marginBottom: 8 }}>
              Semantic Vector Alignment
            </h4>
            <p style={{ fontSize: 13.5, color: '#71717A', lineHeight: 1.6 }}>
              Vector similarity algorithms map your background against the JD. It pinpoints covered keywords, flags gaps, and calculates an ATS percentage match.
            </p>
          </div>

          {/* Step 4 */}
          <div className="card-elevated" style={{ borderRadius: 12, padding: 24 }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#ECFDF5',
              border: '1px solid #A7F3D0',
              padding: '3px 8px',
              borderRadius: 4,
              fontSize: 11,
              fontWeight: 800,
              color: '#059669',
              letterSpacing: '0.04em'
            }}>
              STEP 04
            </div>
            <h4 style={{ fontSize: 17, fontWeight: 800, color: '#18181B', marginTop: 16, marginBottom: 8 }}>
              Grounded Tailoring &amp; Review
            </h4>
            <p style={{ fontSize: 13.5, color: '#71717A', lineHeight: 1.6 }}>
              Review proposed bullet rewrites anchored strictly in your experience. Approve or reject each item with full control, and toggle between JDs on your dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* ── SECTION 5: REAL BEFORE & AFTER HUMAN COMPARISONS ───────────── */}
      <section id="transformations" style={{
        padding: '80px 24px',
        maxWidth: 1040,
        margin: '0 auto'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            fontSize: 12,
            fontWeight: 700,
            color: '#059669',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: 6
          }}>
            Real Transformations
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 40px)', fontWeight: 900, color: '#18181B', letterSpacing: '-0.02em', marginTop: 4 }}>
            Before &amp; After Optimization
          </h2>
          <p style={{ fontSize: 15.5, color: '#71717A', maxWidth: 580, margin: '8px auto 0' }}>
            Notice how passive, generic bullets transform into high-ownership, metric-driven achievements.
          </p>

          {/* Segmented Control Selector (No bubble pills!) */}
          <div style={{
            display: 'inline-flex',
            gap: 4,
            marginTop: 24,
            background: '#F4F4F5',
            padding: '4px',
            borderRadius: 8,
            border: '1px solid #E4E4E7'
          }}>
            {transformationCases.map((tc, idx) => (
              <button
                key={idx}
                onClick={() => setComparisonTab(idx)}
                style={{
                  background: comparisonTab === idx ? '#FFFFFF' : 'transparent',
                  color: comparisonTab === idx ? '#18181B' : '#71717A',
                  border: 'none',
                  borderRadius: 6,
                  padding: '7px 16px',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: comparisonTab === idx ? '0 1px 3px rgba(0, 0, 0, 0.06)' : 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                {tc.role}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Transformation Display */}
        {(() => {
          const currentCase = transformationCases[comparisonTab];
          return (
            <div style={{
              background: '#FFFFFF',
              borderRadius: 14,
              border: '1px solid #E4E4E7',
              boxShadow: '0 4px 20px rgba(24, 24, 27, 0.06)',
              padding: '32px'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                {/* Before */}
                <div style={{
                  background: '#FEF2F2',
                  border: '1px solid #FEE2E2',
                  borderRadius: 10,
                  padding: 20
                }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: '#DC2626', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <X size={14} /> Before Optimization (Weak &amp; Passive)
                  </span>
                  <p style={{ fontSize: 14, color: '#52525B', lineHeight: 1.6, fontStyle: 'italic', margin: 0 }}>
                    "{currentCase.original}"
                  </p>
                </div>

                {/* After */}
                <div style={{
                  background: '#F0FDF4',
                  border: '1.5px solid #86EFAC',
                  borderRadius: 10,
                  padding: 20,
                  boxShadow: '0 4px 14px rgba(16, 185, 129, 0.08)'
                }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: '#166534', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <CheckCircle2 size={14} color="#16A34A" /> ResuMech Grounded ATS Bullet
                  </span>
                  <p style={{ fontSize: 14.5, color: '#18181B', fontWeight: 600, lineHeight: 1.6, margin: 0 }}>
                    "{currentCase.optimized}"
                  </p>
                </div>
              </div>

              {/* Editorial Critique */}
              <div style={{
                marginTop: 20,
                paddingTop: 16,
                borderTop: '1px solid #F4F4F5',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10
              }}>
                <Sparkles size={16} color="#059669" style={{ flexShrink: 0, marginTop: 2 }} />
                <span style={{ fontSize: 13, color: '#52525B', lineHeight: 1.5 }}>
                  <strong style={{ color: '#18181B' }}>Recruiter Breakdown:</strong> {currentCase.critique}
                </span>
              </div>
            </div>
          );
        })()}
      </section>

      {/* ── SECTION 6: FAQ ACCORDION ──────────────────────────────────── */}
      <section id="faq" style={{
        padding: '80px 24px',
        maxWidth: 820,
        margin: '0 auto'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 44 }}>
          <div style={{
            fontSize: 12,
            fontWeight: 700,
            color: '#059669',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: 6
          }}>
            Clear &amp; Direct
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 3.6vw, 40px)', fontWeight: 900, color: '#18181B', letterSpacing: '-0.02em', marginTop: 4 }}>
            Frequently Asked Questions
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                style={{
                  background: '#FFFFFF',
                  border: `1px solid ${isOpen ? '#A7F3D0' : '#E4E4E7'}`,
                  borderRadius: 10,
                  overflow: 'hidden',
                  transition: 'all 0.2s ease',
                  boxShadow: isOpen ? '0 4px 12px rgba(24, 24, 27, 0.04)' : 'none'
                }}
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  style={{
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    padding: '18px 22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#18181B' }}>
                    {faq.q}
                  </span>
                  <div style={{
                    width: 26,
                    height: 26,
                    borderRadius: 6,
                    background: '#F4F4F5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#71717A',
                    flexShrink: 0
                  }}>
                    {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </div>
                </button>

                {isOpen && (
                  <div style={{
                    padding: '0 22px 20px',
                    fontSize: 14,
                    color: '#52525B',
                    lineHeight: 1.6,
                    borderTop: '1px solid #F4F4F5',
                    paddingTop: 14
                  }}>
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── SECTION 7: CALL TO ACTION BANNER ──────────────────────────── */}
      <section style={{
        padding: '60px 24px 100px',
        maxWidth: 1140,
        margin: '0 auto'
      }}>
        <div style={{
          background: '#18181B',
          borderRadius: 20,
          padding: '60px 40px',
          textAlign: 'center',
          color: '#FFFFFF',
          boxShadow: '0 24px 60px -10px rgba(24, 24, 27, 0.25)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Subtle Ambient Radial Glow */}
          <div style={{
            position: 'absolute',
            top: '-60%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '60%',
            height: '120%',
            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, rgba(16, 185, 129, 0) 70%)',
            pointerEvents: 'none'
          }} />

          <div style={{
            fontSize: 12,
            fontWeight: 800,
            color: '#34D399',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: 8
          }}>
            Start Optimizing Today
          </div>
          <h2 style={{ fontSize: 'clamp(32px, 4.2vw, 50px)', fontWeight: 900, letterSpacing: '-0.025em', marginTop: 10, lineHeight: 1.15 }}>
            Ready to stand out in recruiter queues?
          </h2>
          <p style={{ fontSize: 16, color: '#A1A1AA', maxWidth: 540, margin: '16px auto 32px', lineHeight: 1.5 }}>
            Upload your resume, attach your target job descriptions, and experience grounded intelligence built for real career results.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/dashboard')}
              style={{
                background: '#10B981',
                color: '#09090B',
                border: 'none',
                borderRadius: 8,
                padding: '12px 28px',
                fontSize: 14.5,
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 4px 20px rgba(16, 185, 129, 0.35)',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              Get Started in Dashboard <ArrowRight size={16} />
            </button>
            <button
              onClick={() => navigate('/login')}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#FFFFFF',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: 8,
                padding: '12px 24px',
                fontSize: 14.5,
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.14)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'}
            >
              Sign In to Account
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────────────────────────────── */}
      <footer style={{
        borderTop: '1px solid #E4E4E7',
        padding: '40px 32px 32px',
        maxWidth: 1240,
        margin: '0 auto',
        boxSizing: 'border-box'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 20,
          marginBottom: 24
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              background: '#18181B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M12 3L3 20H8.5L12 12.5L15.5 20H21L12 3Z" fill="#10B981" />
              </svg>
            </div>
            <span style={{ fontSize: 16, fontWeight: 900, color: '#18181B' }}>ResuMech</span>
            <span style={{ fontSize: 12, color: '#71717A' }}>• Grounded Resume Intelligence</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 13, color: '#71717A' }}>
            <span onClick={() => scrollTo('live-preview')} style={{ cursor: 'pointer' }}>Demo</span>
            <span onClick={() => scrollTo('workflow')} style={{ cursor: 'pointer' }}>Workflow</span>
            <span onClick={() => scrollTo('features')} style={{ cursor: 'pointer' }}>Features</span>
            <span onClick={() => scrollTo('faq')} style={{ cursor: 'pointer' }}>FAQ</span>
            <span onClick={() => navigate('/login')} style={{ cursor: 'pointer', color: '#059669', fontWeight: 700 }}>Sign In</span>
          </div>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          paddingTop: 20,
          borderTop: '1px solid #F4F4F5',
          fontSize: 12,
          color: '#A1A1AA'
        }}>
          <span>© 2026 ResuMech Intelligence. Engineered with truth-preserving NLP.</span>
          <div style={{ display: 'flex', gap: 16 }}>
            <span>Privacy</span>
            <span>Security</span>
            <span>Terms</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
