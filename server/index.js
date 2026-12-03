const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const verifyAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Admin login required' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    next();
  } catch {
    res.status(400).json({ message: 'Invalid Token' });
  }
};

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
    const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '2d' });
    return res.json({ token });
  }
  res.status(401).json({ message: 'Invalid Admin Username or Password' });
});

// Get All Portfolio Data
app.get('/api/portfolio', async (req, res) => {
  try {
    const [[profile]] = await db.query('SELECT * FROM profile_settings WHERE id = 1');
    const [skills] = await db.query('SELECT * FROM skills ORDER BY id ASC');
    const [experience] = await db.query('SELECT * FROM experience ORDER BY id ASC');
    const [education] = await db.query('SELECT * FROM education ORDER BY id DESC');
    const [certificates] = await db.query('SELECT * FROM certificates ORDER BY id ASC');
    const [projects] = await db.query('SELECT * FROM projects ORDER BY id ASC');
    res.json({ profile, skills, experience, education, certificates, projects });
  } catch {
    res.status(500).json({ message: 'Failed to load portfolio data' });
  }
});

// Update Profile, Stats, Contact & Resume
app.put('/api/profile', verifyAdmin, async (req, res) => {
  const {
    name, role, badge_text, bio, about_p1, about_p2,
    stat_cgpa, stat_internships, stat_certs, stat_stack,
    resume_url, avatar_url, github_url, linkedin_url, email, phone
  } = req.body;

  await db.query(
    `UPDATE profile_settings SET
      name=?, role=?, badge_text=?, bio=?, about_p1=?, about_p2=?,
      stat_cgpa=?, stat_internships=?, stat_certs=?, stat_stack=?,
      resume_url=?, avatar_url=?, github_url=?, linkedin_url=?, email=?, phone=?
     WHERE id=1`,
    [
      name, role, badge_text, bio, about_p1, about_p2,
      stat_cgpa, stat_internships, stat_certs, stat_stack,
      resume_url, avatar_url, github_url, linkedin_url, email, phone || '+91 9361937957'
    ]
  );
  res.json({ message: 'Profile updated' });
});

// Skills CRUD
app.post('/api/skills', verifyAdmin, async (req, res) => {
  await db.query('INSERT INTO skills (name, category) VALUES (?, ?)', [req.body.name, req.body.category]);
  res.status(201).json({ message: 'Skill added' });
});
app.delete('/api/skills/:id', verifyAdmin, async (req, res) => {
  await db.query('DELETE FROM skills WHERE id = ?', [req.params.id]);
  res.json({ message: 'Skill deleted' });
});

// Experience CRUD
app.post('/api/experience', verifyAdmin, async (req, res) => {
  const { role, company, duration, work_mode, description } = req.body;
  await db.query(
    'INSERT INTO experience (role, company, duration, work_mode, description) VALUES (?, ?, ?, ?, ?)',
    [role, company, duration, work_mode || 'Remote', description]
  );
  res.status(201).json({ message: 'Experience added' });
});
app.put('/api/experience/:id', verifyAdmin, async (req, res) => {
  const { role, company, duration, work_mode, description } = req.body;
  await db.query(
    'UPDATE experience SET role=?, company=?, duration=?, work_mode=?, description=? WHERE id=?',
    [role, company, duration, work_mode, description, req.params.id]
  );
  res.json({ message: 'Experience updated' });
});
app.delete('/api/experience/:id', verifyAdmin, async (req, res) => {
  await db.query('DELETE FROM experience WHERE id = ?', [req.params.id]);
  res.json({ message: 'Experience deleted' });
});

// Education CRUD
app.post('/api/education', verifyAdmin, async (req, res) => {
  const { degree, institution, duration, score, description } = req.body;
  await db.query(
    'INSERT INTO education (degree, institution, duration, score, description) VALUES (?, ?, ?, ?, ?)',
    [degree, institution, duration, score, description]
  );
  res.status(201).json({ message: 'Education added' });
});
app.put('/api/education/:id', verifyAdmin, async (req, res) => {
  const { degree, institution, duration, score, description } = req.body;
  await db.query(
    'UPDATE education SET degree=?, institution=?, duration=?, score=?, description=? WHERE id=?',
    [degree, institution, duration, score, description, req.params.id]
  );
  res.json({ message: 'Education updated' });
});
app.delete('/api/education/:id', verifyAdmin, async (req, res) => {
  await db.query('DELETE FROM education WHERE id = ?', [req.params.id]);
  res.json({ message: 'Education deleted' });
});

// Certificates CRUD
app.post('/api/certificates', verifyAdmin, async (req, res) => {
  const { title, issuer, issue_date, credential_id, verify_url, description } = req.body;
  await db.query(
    'INSERT INTO certificates (title, issuer, issue_date, credential_id, verify_url, description) VALUES (?, ?, ?, ?, ?, ?)',
    [title, issuer, issue_date, credential_id, verify_url, description]
  );
  res.status(201).json({ message: 'Certificate added' });
});
app.put('/api/certificates/:id', verifyAdmin, async (req, res) => {
  const { title, issuer, issue_date, credential_id, verify_url, description } = req.body;
  await db.query(
    'UPDATE certificates SET title=?, issuer=?, issue_date=?, credential_id=?, verify_url=?, description=? WHERE id=?',
    [title, issuer, issue_date, credential_id, verify_url, description, req.params.id]
  );
  res.json({ message: 'Certificate updated' });
});
app.delete('/api/certificates/:id', verifyAdmin, async (req, res) => {
  await db.query('DELETE FROM certificates WHERE id = ?', [req.params.id]);
  res.json({ message: 'Certificate deleted' });
});

// Projects CRUD
app.post('/api/projects', verifyAdmin, async (req, res) => {
  const { title, description, tech_stack, github_url, live_url } = req.body;
  await db.query(
    'INSERT INTO projects (title, description, tech_stack, github_url, live_url) VALUES (?, ?, ?, ?, ?)',
    [title, description, tech_stack, github_url, live_url]
  );
  res.status(201).json({ message: 'Project added' });
});
app.put('/api/projects/:id', verifyAdmin, async (req, res) => {
  const { title, description, tech_stack, github_url, live_url } = req.body;
  await db.query(
    'UPDATE projects SET title=?, description=?, tech_stack=?, github_url=?, live_url=? WHERE id=?',
    [title, description, tech_stack, github_url, live_url, req.params.id]
  );
  res.json({ message: 'Project updated' });
});
app.delete('/api/projects/:id', verifyAdmin, async (req, res) => {
  await db.query('DELETE FROM projects WHERE id = ?', [req.params.id]);
  res.json({ message: 'Project deleted' });
});

app.listen(process.env.PORT || 5000, () => console.log('Portfolio Server running on port 5000'));