import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';
const DEFAULT_LINKEDIN = 'https://www.linkedin.com/in/muthurathi-shanmugavel/';

const SKILL_GROUPS = [
  'Frontend Development',
  'Backend & Database',
  'AI, Data & Developer Tools',
];

function App() {
  const [theme, setTheme] = useState(localStorage.getItem('mrs_theme') || 'dark');
  const [adminToken, setAdminToken] = useState(localStorage.getItem('mrs_admin_token') || '');
  const [showLogin, setShowLogin] = useState(false);
  const [creds, setCreds] = useState({ username: '', password: '' });
  const [authMsg, setAuthMsg] = useState('');

  const [showMessageModal, setShowMessageModal] = useState(false);
  const [quickMsg, setQuickMsg] = useState({ sender: '', note: '' });
  const [sentNotice, setSentNotice] = useState('');

  const [profile, setProfile] = useState({});
  const [skills, setSkills] = useState([]);
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [projects, setProjects] = useState([]);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({});

  const [skillDraft, setSkillDraft] = useState({ name: '', category: SKILL_GROUPS[0] });
  const [expDraft, setExpDraft] = useState({ id: null, role: '', company: '', duration: '', work_mode: 'Remote', description: '' });
  const [openExpEditor, setOpenExpEditor] = useState(false);

  const [eduDraft, setEduDraft] = useState({ id: null, degree: '', institution: '', duration: '', score: '', description: '' });
  const [openEduEditor, setOpenEduEditor] = useState(false);

  const [certDraft, setCertDraft] = useState({ id: null, title: '', issuer: '', issue_date: '', credential_id: '', verify_url: '', description: '' });
  const [openCertEditor, setOpenCertEditor] = useState(false);

  const [projDraft, setProjDraft] = useState({ id: null, title: '', description: '', tech_stack: '', github_url: '', live_url: '' });
  const [openProjEditor, setOpenProjEditor] = useState(false);

  const authConfig = { headers: { Authorization: `Bearer ${adminToken}` } };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('mrs_theme', theme);
  }, [theme]);

  const scrollToEditor = (elementId) => {
    setTimeout(() => {
      document.getElementById(elementId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const loadPortfolio = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/portfolio`);
      setProfile(data.profile || {});
      setProfileDraft(data.profile || {});
      setSkills(data.skills || []);
      setExperience(data.experience || []);
      setEducation(data.education || []);
      setCertificates(data.certificates || []);
      setProjects(data.projects || []);
    } catch (err) {
      console.error('Portfolio fetch error:', err);
    }
  };

  useEffect(() => {
    loadPortfolio();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthMsg('');
    try {
      const { data } = await axios.post(`${API_URL}/admin/login`, creds);
      localStorage.setItem('mrs_admin_token', data.token);
      setAdminToken(data.token);
      setShowLogin(false);
      setCreds({ username: '', password: '' });
    } catch (err) {
      setAuthMsg(err.response?.data?.message || 'Login failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('mrs_admin_token');
    setAdminToken('');
    setEditingProfile(false);
    setOpenExpEditor(false);
    setOpenEduEditor(false);
    setOpenCertEditor(false);
    setOpenProjEditor(false);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    await axios.put(`${API_URL}/profile`, profileDraft, authConfig);
    setEditingProfile(false);
    loadPortfolio();
  };

  const addSkill = async (e) => {
    e.preventDefault();
    if (!skillDraft.name.trim()) return;
    await axios.post(`${API_URL}/skills`, skillDraft, authConfig);
    setSkillDraft({ ...skillDraft, name: '' });
    loadPortfolio();
  };

  const removeSkill = async (id) => {
    await axios.delete(`${API_URL}/skills/${id}`, authConfig);
    loadPortfolio();
  };

  const saveExp = async (e) => {
    e.preventDefault();
    if (expDraft.id) await axios.put(`${API_URL}/experience/${expDraft.id}`, expDraft, authConfig);
    else await axios.post(`${API_URL}/experience`, expDraft, authConfig);
    setExpDraft({ id: null, role: '', company: '', duration: '', work_mode: 'Remote', description: '' });
    setOpenExpEditor(false);
    loadPortfolio();
  };

  const removeExp = async (id) => {
    if (!window.confirm('Delete experience item?')) return;
    await axios.delete(`${API_URL}/experience/${id}`, authConfig);
    loadPortfolio();
  };

  const saveEdu = async (e) => {
    e.preventDefault();
    if (eduDraft.id) await axios.put(`${API_URL}/education/${eduDraft.id}`, eduDraft, authConfig);
    else await axios.post(`${API_URL}/education`, eduDraft, authConfig);
    setEduDraft({ id: null, degree: '', institution: '', duration: '', score: '', description: '' });
    setOpenEduEditor(false);
    loadPortfolio();
  };

  const removeEdu = async (id) => {
    if (!window.confirm('Delete education item?')) return;
    await axios.delete(`${API_URL}/education/${id}`, authConfig);
    loadPortfolio();
  };

  const saveCert = async (e) => {
    e.preventDefault();
    if (certDraft.id) await axios.put(`${API_URL}/certificates/${certDraft.id}`, certDraft, authConfig);
    else await axios.post(`${API_URL}/certificates`, certDraft, authConfig);
    setCertDraft({ id: null, title: '', issuer: '', issue_date: '', credential_id: '', verify_url: '', description: '' });
    setOpenCertEditor(false);
    loadPortfolio();
  };

  const removeCert = async (id) => {
    if (!window.confirm('Delete certificate?')) return;
    await axios.delete(`${API_URL}/certificates/${id}`, authConfig);
    loadPortfolio();
  };

  const saveProject = async (e) => {
    e.preventDefault();
    if (projDraft.id) await axios.put(`${API_URL}/projects/${projDraft.id}`, projDraft, authConfig);
    else await axios.post(`${API_URL}/projects`, projDraft, authConfig);
    setProjDraft({ id: null, title: '', description: '', tech_stack: '', github_url: '', live_url: '' });
    setOpenProjEditor(false);
    loadPortfolio();
  };

  const removeProject = async (id) => {
    if (!window.confirm('Delete project?')) return;
    await axios.delete(`${API_URL}/projects/${id}`, authConfig);
    loadPortfolio();
  };

  const displayName = profile.name || 'MUTHU RATHI S';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('');

  const statStackVal =
    profile.stat_stack && profile.stat_stack.toUpperCase().includes('PERN')
      ? 'MERN'
      : profile.stat_stack || 'MERN';

  const emailVal = profile.email || 'muthurathi2005@gmail.com';
  const phoneVal = profile.phone || '+91 9361937957';
  const linkedinVal = profile.linkedin_url || DEFAULT_LINKEDIN;

  const openGmailCompose = (senderEmail = '', messageBody = '') => {
    const subject = encodeURIComponent(
      senderEmail ? `Portfolio Inquiry from ${senderEmail}` : 'Portfolio Inquiry'
    );
    const body = encodeURIComponent(
      senderEmail && messageBody
        ? `From: ${senderEmail}\n\n${messageBody}`
        : messageBody
    );
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailVal)}&su=${subject}&body=${body}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  };

  const handleQuickSend = (e) => {
    e.preventDefault();
    openGmailCompose(quickMsg.sender, quickMsg.note);
    setSentNotice('Gmail compose opened in a new tab.');
    setQuickMsg({ sender: '', note: '' });
  };

  return (
    <div className="site-shell">
      <header className="top-nav">
        <a href="#home" className="brand-mark">
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt={displayName} className="nav-avatar-icon" />
          ) : (
            <span className="nav-avatar-fallback">{initials}</span>
          )}
          <span>{displayName}</span>
        </a>
        <nav className="nav-menu">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#experience">Experience</a>
          <a href="#education">Education</a>
          <a href="#certificates">Certificates</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            aria-label="Switch theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          {!adminToken ? (
            <button type="button" className="admin-pill" onClick={() => setShowLogin(true)}>
              Admin
            </button>
          ) : (
            <button type="button" className="admin-pill logout" onClick={handleLogout}>
              Logout
            </button>
          )}
        </nav>
      </header>

      {showLogin && (
        <div className="modal-layer">
          <div className="modal-card">
            <h3>Admin Sign In</h3>
            {authMsg && <p className="alert-error">{authMsg}</p>}
            <form onSubmit={handleLogin} className="stack-form">
              <input type="text" placeholder="Username" value={creds.username} onChange={(e) => setCreds({ ...creds, username: e.target.value })} required />
              <input type="password" placeholder="Password" value={creds.password} onChange={(e) => setCreds({ ...creds, password: e.target.value })} required />
              <div className="row-actions">
                <button type="submit" className="btn-solid">Login</button>
                <button type="button" className="btn-muted" onClick={() => setShowLogin(false)}>Close</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showMessageModal && (
        <div className="modal-layer">
          <div className="modal-card">
            <h3>Send a Quick Message</h3>
            {sentNotice && <p className="ok-note">{sentNotice}</p>}
            <form onSubmit={handleQuickSend} className="stack-form">
              <input type="email" placeholder="Your Email *" value={quickMsg.sender} onChange={(e) => setQuickMsg({ ...quickMsg, sender: e.target.value })} required />
              <textarea rows="3" placeholder="Write your message *" value={quickMsg.note} onChange={(e) => setQuickMsg({ ...quickMsg, note: e.target.value })} required />
              <div className="row-actions">
                <button type="submit" className="btn-solid">Send</button>
                <button
                  type="button"
                  className="btn-muted"
                  onClick={() => {
                    setShowMessageModal(false);
                    setSentNotice('');
                  }}
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1. HERO */}
      <section id="home" className="section-block hero-section">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            {profile.badge_text && <span className="status-badge">✦ {profile.badge_text}</span>}
            <h1 className="hero-heading">
              Hi, I&apos;m <span className="name-highlight">{displayName}</span>
            </h1>
            <p className="hero-role">{profile.role || 'Full Stack - Web Developer | Software Developer'}</p>
            <p className="hero-bio">{profile.bio}</p>

            <div className="hero-cta-row">
              <a href="#projects" className="btn-solid">Explore Projects</a>
              {profile.resume_url && (
                <a href={profile.resume_url} target="_blank" rel="noreferrer" className="resume-btn">
                  Download Resume
                </a>
              )}
              {adminToken && (
                <button
                  type="button"
                  className="btn-edit-outline"
                  onClick={() => {
                    const nextState = !editingProfile;
                    setEditingProfile(nextState);
                    if (nextState) scrollToEditor('profile-editor');
                  }}
                >
                  {editingProfile ? 'Close Profile Editor' : 'Edit Profile & Resume'}
                </button>
              )}
            </div>
          </div>

          <div className="hero-portrait-wrap">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt={displayName} className="portrait-ring" />
            ) : (
              <div className="portrait-ring placeholder-avatar">{initials}</div>
            )}
          </div>
        </div>

        {adminToken && editingProfile && (
          <div className="wrap">
            <form id="profile-editor" onSubmit={saveProfile} className="editor-panel stack-form">
              <h3>Update Profile, Stats &amp; Contact</h3>
              <input type="text" placeholder="Full Name" value={profileDraft.name || ''} onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })} required />
              <input type="text" placeholder="Role Title" value={profileDraft.role || ''} onChange={(e) => setProfileDraft({ ...profileDraft, role: e.target.value })} required />
              <input type="text" placeholder="Availability Badge" value={profileDraft.badge_text || ''} onChange={(e) => setProfileDraft({ ...profileDraft, badge_text: e.target.value })} />
              <textarea rows="2" placeholder="Hero Bio" value={profileDraft.bio || ''} onChange={(e) => setProfileDraft({ ...profileDraft, bio: e.target.value })} />
              <textarea rows="2" placeholder="About Paragraph 1" value={profileDraft.about_p1 || ''} onChange={(e) => setProfileDraft({ ...profileDraft, about_p1: e.target.value })} />
              <textarea rows="2" placeholder="About Paragraph 2" value={profileDraft.about_p2 || ''} onChange={(e) => setProfileDraft({ ...profileDraft, about_p2: e.target.value })} />
              <div className="four-col">
                <input type="text" placeholder="CGPA" value={profileDraft.stat_cgpa || ''} onChange={(e) => setProfileDraft({ ...profileDraft, stat_cgpa: e.target.value })} />
                <input type="text" placeholder="Internships" value={profileDraft.stat_internships || ''} onChange={(e) => setProfileDraft({ ...profileDraft, stat_internships: e.target.value })} />
                <input type="text" placeholder="Certificates" value={profileDraft.stat_certs || ''} onChange={(e) => setProfileDraft({ ...profileDraft, stat_certs: e.target.value })} />
                <input type="text" placeholder="Stack Label" value={profileDraft.stat_stack || ''} onChange={(e) => setProfileDraft({ ...profileDraft, stat_stack: e.target.value })} />
              </div>
              <div className="two-col">
                <input type="text" placeholder="Email" value={profileDraft.email || ''} onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })} />
                <input type="text" placeholder="Phone (+91 ...)" value={profileDraft.phone || ''} onChange={(e) => setProfileDraft({ ...profileDraft, phone: e.target.value })} />
              </div>
              <input type="text" placeholder="Resume Link" value={profileDraft.resume_url || ''} onChange={(e) => setProfileDraft({ ...profileDraft, resume_url: e.target.value })} />
              <input type="text" placeholder="Profile Photo URL" value={profileDraft.avatar_url || ''} onChange={(e) => setProfileDraft({ ...profileDraft, avatar_url: e.target.value })} />
              <input type="text" placeholder="GitHub URL" value={profileDraft.github_url || ''} onChange={(e) => setProfileDraft({ ...profileDraft, github_url: e.target.value })} />
              <input type="text" placeholder="LinkedIn URL" value={profileDraft.linkedin_url || ''} onChange={(e) => setProfileDraft({ ...profileDraft, linkedin_url: e.target.value })} />
              <div className="row-actions">
                <button type="submit" className="btn-solid">Save Profile</button>
                <button type="button" className="btn-muted" onClick={() => setEditingProfile(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}
      </section>

      {/* 2. ABOUT ME */}
      <section id="about" className="section-block">
        <div className="wrap">
          <div className="section-title-box">
            <h2>About <span className="accent-word">Me</span></h2>
            <p>Get to know my background and development journey</p>
          </div>
          <div className="about-layout">
            <div className="surface-box about-text-col">
              <p>{profile.about_p1}</p>
              <p>{profile.about_p2}</p>
            </div>
            <div className="stats-quad">
              <div className="surface-box stat-tile">
                <strong>{profile.stat_cgpa || '7.99'}</strong>
                <span>B.E CSE CGPA</span>
              </div>
              <div className="surface-box stat-tile">
                <strong>{profile.stat_internships || '2+'}</strong>
                <span>Internships Completed</span>
              </div>
              <div className="surface-box stat-tile">
                <strong>{profile.stat_certs || '6'}</strong>
                <span>Credentials Earned</span>
              </div>
              <div className="surface-box stat-tile">
                <strong>{statStackVal}</strong>
                <span>Full-Stack Core</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TECHNICAL SKILLS */}
      <section id="skills" className="section-block">
        <div className="wrap">
          <div className="section-title-box">
            <h2>Technical <span className="accent-word">Skills</span></h2>
            <p>Technologies and tools I work with</p>
          </div>
          {adminToken && (
            <form onSubmit={addSkill} className="editor-panel inline-row">
              <input type="text" placeholder="New skill name..." value={skillDraft.name} onChange={(e) => setSkillDraft({ ...skillDraft, name: e.target.value })} required />
              <select value={skillDraft.category} onChange={(e) => setSkillDraft({ ...skillDraft, category: e.target.value })}>
                {SKILL_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              <button type="submit" className="btn-solid">+ Add Skill</button>
            </form>
          )}
          <div className="skills-two-col">
            {SKILL_GROUPS.map((group) => {
              const list = skills.filter((s) => s.category === group);
              return (
                <div key={group} className="surface-box skill-group-card">
                  <h3>{group}</h3>
                  <div className="pill-wrap">
                    {list.map((item) => (
                      <span key={item.id} className="tech-pill">
                        {item.name}
                        {adminToken && <button type="button" className="pill-x" onClick={() => removeSkill(item.id)}>×</button>}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. EXPERIENCE */}
      <section id="experience" className="section-block">
        <div className="wrap">
          <div className="section-title-box">
            <h2>Internship <span className="accent-word">Experience</span></h2>
            <p>Practical industry exposure and real-world contributions</p>
            {adminToken && (
              <button
                type="button"
                className="btn-edit-outline top-gap"
                onClick={() => {
                  setExpDraft({ id: null, role: '', company: '', duration: '', work_mode: 'Remote', description: '' });
                  setOpenExpEditor(true);
                  scrollToEditor('exp-editor');
                }}
              >
                + Add Experience
              </button>
            )}
          </div>
          {adminToken && openExpEditor && (
            <form id="exp-editor" onSubmit={saveExp} className="editor-panel stack-form">
              <h3>{expDraft.id ? 'Edit Experience' : 'Add Experience'}</h3>
              <input type="text" placeholder="Role *" value={expDraft.role} onChange={(e) => setExpDraft({ ...expDraft, role: e.target.value })} required />
              <input type="text" placeholder="Company *" value={expDraft.company} onChange={(e) => setExpDraft({ ...expDraft, company: e.target.value })} required />
              <div className="two-col">
                <input type="text" placeholder="Duration *" value={expDraft.duration} onChange={(e) => setExpDraft({ ...expDraft, duration: e.target.value })} required />
                <input type="text" placeholder="Work Mode (Remote / Onsite)" value={expDraft.work_mode || ''} onChange={(e) => setExpDraft({ ...expDraft, work_mode: e.target.value })} />
              </div>
              <textarea rows="3" placeholder="Description *" value={expDraft.description} onChange={(e) => setExpDraft({ ...expDraft, description: e.target.value })} required />
              <div className="row-actions">
                <button type="submit" className="btn-solid">Save</button>
                <button type="button" className="btn-muted" onClick={() => setOpenExpEditor(false)}>Cancel</button>
              </div>
            </form>
          )}
          <div className="cards-grid-two">
            {experience.map((exp) => (
              <article key={exp.id} className="surface-box item-card">
                <div className="card-meta-row">
                  <span className="date-tag">{exp.duration}</span>
                  <span className="mode-tag">{exp.work_mode}</span>
                </div>
                <h3>{exp.role}</h3>
                <p className="org-label">{exp.company}</p>
                <p className="body-copy">{exp.description}</p>
                {adminToken && (
                  <div className="card-admin-bar">
                    <button
                      type="button"
                      className="mini-edit"
                      onClick={() => {
                        setExpDraft(exp);
                        setOpenExpEditor(true);
                        scrollToEditor('exp-editor');
                      }}
                    >
                      Edit
                    </button>
                    <button type="button" className="mini-del" onClick={() => removeExp(exp.id)}>Delete</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. EDUCATION */}
      <section id="education" className="section-block">
        <div className="wrap">
          <div className="section-title-box">
            <h2>My <span className="accent-word">Education</span></h2>
            <p>Academic qualification and foundation</p>
            {adminToken && (
              <button
                type="button"
                className="btn-edit-outline top-gap"
                onClick={() => {
                  setEduDraft({ id: null, degree: '', institution: '', duration: '', score: '', description: '' });
                  setOpenEduEditor(true);
                  scrollToEditor('edu-editor');
                }}
              >
                + Add Education
              </button>
            )}
          </div>
          {adminToken && openEduEditor && (
            <form id="edu-editor" onSubmit={saveEdu} className="editor-panel stack-form">
              <h3>{eduDraft.id ? 'Edit Education' : 'Add Education'}</h3>
              <input type="text" placeholder="Degree *" value={eduDraft.degree} onChange={(e) => setEduDraft({ ...eduDraft, degree: e.target.value })} required />
              <input type="text" placeholder="Institution *" value={eduDraft.institution} onChange={(e) => setEduDraft({ ...eduDraft, institution: e.target.value })} required />
              <div className="two-col">
                <input type="text" placeholder="Duration *" value={eduDraft.duration} onChange={(e) => setEduDraft({ ...eduDraft, duration: e.target.value })} required />
                <input type="text" placeholder="CGPA / Score" value={eduDraft.score || ''} onChange={(e) => setEduDraft({ ...eduDraft, score: e.target.value })} />
              </div>
              <textarea rows="2" placeholder="Description" value={eduDraft.description || ''} onChange={(e) => setEduDraft({ ...eduDraft, description: e.target.value })} />
              <div className="row-actions">
                <button type="submit" className="btn-solid">Save</button>
                <button type="button" className="btn-muted" onClick={() => setOpenEduEditor(false)}>Cancel</button>
              </div>
            </form>
          )}
          <div className="stack-list">
            {education.map((edu) => (
              <div key={edu.id} className="surface-box edu-card">
                <div className="card-meta-row">
                  <span className="date-tag">{edu.duration}</span>
                  {edu.score && <span className="score-tag">{edu.score}</span>}
                </div>
                <h3>{edu.degree}</h3>
                <p className="org-label">{edu.institution}</p>
                <p className="body-copy">{edu.description}</p>
                {adminToken && (
                  <div className="card-admin-bar">
                    <button
                      type="button"
                      className="mini-edit"
                      onClick={() => {
                        setEduDraft(edu);
                        setOpenEduEditor(true);
                        scrollToEditor('edu-editor');
                      }}
                    >
                      Edit
                    </button>
                    <button type="button" className="mini-del" onClick={() => removeEdu(edu.id)}>Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CERTIFICATES */}
      <section id="certificates" className="section-block">
        <div className="wrap">
          <div className="section-title-box">
            <h2>Certificates &amp; <span className="accent-word">Credentials</span></h2>
            <p>Verified certifications and technical milestones</p>
            {adminToken && (
              <button
                type="button"
                className="btn-edit-outline top-gap"
                onClick={() => {
                  setCertDraft({ id: null, title: '', issuer: '', issue_date: '', credential_id: '', verify_url: '', description: '' });
                  setOpenCertEditor(true);
                  scrollToEditor('cert-editor');
                }}
              >
                + Add Certificate
              </button>
            )}
          </div>
          {adminToken && openCertEditor && (
            <form id="cert-editor" onSubmit={saveCert} className="editor-panel stack-form">
              <h3>{certDraft.id ? 'Edit Certificate' : 'Add Certificate'}</h3>
              <input type="text" placeholder="Certificate Title *" value={certDraft.title} onChange={(e) => setCertDraft({ ...certDraft, title: e.target.value })} required />
              <input type="text" placeholder="Issuer *" value={certDraft.issuer} onChange={(e) => setCertDraft({ ...certDraft, issuer: e.target.value })} required />
              <div className="two-col">
                <input type="text" placeholder="Date" value={certDraft.issue_date || ''} onChange={(e) => setCertDraft({ ...certDraft, issue_date: e.target.value })} />
                <input type="text" placeholder="Credential ID" value={certDraft.credential_id || ''} onChange={(e) => setCertDraft({ ...certDraft, credential_id: e.target.value })} />
              </div>
              <input type="text" placeholder="Verify Link" value={certDraft.verify_url || ''} onChange={(e) => setCertDraft({ ...certDraft, verify_url: e.target.value })} />
              <textarea rows="2" placeholder="Description" value={certDraft.description || ''} onChange={(e) => setCertDraft({ ...certDraft, description: e.target.value })} />
              <div className="row-actions">
                <button type="submit" className="btn-solid">Save</button>
                <button type="button" className="btn-muted" onClick={() => setOpenCertEditor(false)}>Cancel</button>
              </div>
            </form>
          )}
          <div className="cards-grid-two">
            {certificates.map((cert) => (
              <article key={cert.id} className="surface-box item-card">
                <div className="card-meta-row">
                  <span className="badge-medal">🏅</span>
                  {cert.issue_date && <span className="date-tag">{cert.issue_date}</span>}
                </div>
                <h3>{cert.title}</h3>
                <p className="org-label">{cert.issuer}</p>
                <p className="body-copy">{cert.description}</p>
                <div className="card-footer-row">
                  <span className="cred-code">{cert.credential_id ? `ID: ${cert.credential_id}` : ''}</span>
                  {cert.verify_url && (
                    <a href={cert.verify_url} target="_blank" rel="noreferrer" className="link-accent">Verify ↗</a>
                  )}
                </div>
                {adminToken && (
                  <div className="card-admin-bar">
                    <button
                      type="button"
                      className="mini-edit"
                      onClick={() => {
                        setCertDraft(cert);
                        setOpenCertEditor(true);
                        scrollToEditor('cert-editor');
                      }}
                    >
                      Edit
                    </button>
                    <button type="button" className="mini-del" onClick={() => removeCert(cert.id)}>Delete</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. PROJECTS */}
      <section id="projects" className="section-block">
        <div className="wrap">
          <div className="section-title-box">
            <h2>Featured <span className="accent-word">Projects</span></h2>
            <p>Dynamic projects stored and fetched from MySQL</p>
            {adminToken && (
              <button
                type="button"
                className="btn-edit-outline top-gap"
                onClick={() => {
                  setProjDraft({ id: null, title: '', description: '', tech_stack: '', github_url: '', live_url: '' });
                  setOpenProjEditor(true);
                  scrollToEditor('proj-editor');
                }}
              >
                + Add Project
              </button>
            )}
          </div>
          {adminToken && openProjEditor && (
            <form id="proj-editor" onSubmit={saveProject} className="editor-panel stack-form">
              <h3>{projDraft.id ? 'Edit Project' : 'Add Project'}</h3>
              <input type="text" placeholder="Project Title *" value={projDraft.title} onChange={(e) => setProjDraft({ ...projDraft, title: e.target.value })} required />
              <input type="text" placeholder="Tech Stack *" value={projDraft.tech_stack} onChange={(e) => setProjDraft({ ...projDraft, tech_stack: e.target.value })} required />
              <textarea rows="3" placeholder="Description *" value={projDraft.description} onChange={(e) => setProjDraft({ ...projDraft, description: e.target.value })} required />
              <input type="text" placeholder="GitHub URL" value={projDraft.github_url || ''} onChange={(e) => setProjDraft({ ...projDraft, github_url: e.target.value })} />
              <input type="text" placeholder="Live Demo URL" value={projDraft.live_url || ''} onChange={(e) => setProjDraft({ ...projDraft, live_url: e.target.value })} />
              <div className="row-actions">
                <button type="submit" className="btn-solid">Save Project</button>
                <button type="button" className="btn-muted" onClick={() => setOpenProjEditor(false)}>Cancel</button>
              </div>
            </form>
          )}
          <div className="cards-grid-two">
            {projects.map((proj) => (
              <article key={proj.id} className="surface-box item-card">
                <h3>{proj.title}</h3>
                <p className="body-copy">{proj.description}</p>
                {proj.tech_stack && <div className="stack-chip-line">{proj.tech_stack}</div>}
                <div className="card-footer-row">
                  {proj.github_url && <a href={proj.github_url} target="_blank" rel="noreferrer" className="link-accent">GitHub ↗</a>}
                  {proj.live_url && <a href={proj.live_url} target="_blank" rel="noreferrer" className="link-accent">Live Demo ↗</a>}
                </div>
                {adminToken && (
                  <div className="card-admin-bar">
                    <button
                      type="button"
                      className="mini-edit"
                      onClick={() => {
                        setProjDraft(proj);
                        setOpenProjEditor(true);
                        scrollToEditor('proj-editor');
                      }}
                    >
                      Edit
                    </button>
                    <button type="button" className="mini-del" onClick={() => removeProject(proj.id)}>Delete</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CONTACT & FOOTER */}
      <section id="contact" className="section-block contact-cta-section">
        <div className="wrap contact-center-stack">
          <span className="contact-kicker">CONTACT</span>
          <h2 className="contact-big-title">Let&apos;s build something that ships.</h2>
          <p className="contact-subcopy">
            Open to full-stack development roles and internships — web apps, APIs, databases, or anything in between.
          </p>

          <div className="contact-pill-row">
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailVal)}`}
              target="_blank"
              rel="noreferrer"
              className="contact-info-pill"
            >
              <span>✉</span> {emailVal}
            </a>
            <a href={`tel:${phoneVal.replace(/\s+/g, '')}`} className="contact-info-pill">
              <span>📞</span> {phoneVal}
            </a>
          </div>

          <div className="social-circle-row">
            {profile.github_url && (
              <a href={profile.github_url} target="_blank" rel="noreferrer" className="circle-icon-btn" aria-label="GitHub">
                GH
              </a>
            )}
            <a href={linkedinVal} target="_blank" rel="noreferrer" className="circle-icon-btn" aria-label="LinkedIn">
              in
            </a>
            <button
              type="button"
              className="circle-icon-btn"
              aria-label="Compose Mail"
              onClick={() => openGmailCompose()}
            >
              ✉
            </button>
            <a href={`tel:${phoneVal.replace(/\s+/g, '')}`} className="circle-icon-btn" aria-label="Phone">
              ☎
            </a>
          </div>

          <button type="button" className="quick-msg-btn" onClick={() => setShowMessageModal(true)}>
            ✉ Send a Quick Message
          </button>
        </div>
      </section>

      <footer className="footer-block">
        <div className="wrap footer-inner">
          <p className="muted-sub">© 2026 {displayName}. Built layer by layer.</p>
          <div className="footer-right-actions">
            <button
              type="button"
              className="footer-admin-btn"
              onClick={() => (adminToken ? handleLogout() : setShowLogin(true))}
            >
              {adminToken ? 'Admin Logout' : 'Admin Login'}
            </button>
            {profile.resume_url && (
              <a href={profile.resume_url} target="_blank" rel="noreferrer" className="footer-resume-link">
                📄 Resume.pdf
              </a>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;