import { useNavigate } from 'react-router-dom'
import './Dashboard.css'

const TECH_CARDS = [
  {
    name: 'Jenkins',
    role: 'CI/CD Orchestration',
    color: '#d33833',
    bg: 'rgba(211,56,51,0.1)',
    icon: '⚙',
    desc: 'Multi-stage pipeline: build, test, SonarQube scan, Docker build & push, Ansible deploy.',
  },
  {
    name: 'SonarQube',
    role: 'Code Quality Gate',
    color: '#4e9bcd',
    bg: 'rgba(78,155,205,0.1)',
    icon: '🔍',
    desc: 'Static analysis for bugs, vulnerabilities, code smells. Quality gate blocks bad merges.',
  },
  {
    name: 'Docker',
    role: 'Containerisation',
    color: '#2496ed',
    bg: 'rgba(36,150,237,0.1)',
    icon: '🐳',
    desc: 'Backend and frontend each packaged as Docker images. Orchestrated via Docker Compose.',
  },
  {
    name: 'Ansible',
    role: 'Configuration & Deploy',
    color: '#ee0000',
    bg: 'rgba(238,0,0,0.1)',
    icon: '📦',
    desc: 'Idempotent deployment playbooks pull latest images, stop old containers, start new ones.',
  },
  {
    name: 'GitHub',
    role: 'Version Control & PRs',
    color: '#8b949e',
    bg: 'rgba(139,148,158,0.1)',
    icon: '🐙',
    desc: 'Source of truth. AI agent auto-creates PRs with fixes after SonarQube issues are found.',
  },
  {
    name: 'Ollama',
    role: 'Local LLM (CodeLlama)',
    color: '#3fb950',
    bg: 'rgba(63,185,80,0.1)',
    icon: '🤖',
    desc: 'CodeLlama:7b explains issues & generates code fixes. Runs locally—no API key required.',
  },
]

const PIPELINE_STAGES = [
  { name: 'Checkout', status: 'done', color: '#3fb950' },
  { name: 'Test', status: 'done', color: '#3fb950' },
  { name: 'Build', status: 'done', color: '#3fb950' },
  { name: 'SonarQube', status: 'done', color: '#3fb950' },
  { name: 'Quality Gate', status: 'done', color: '#3fb950' },
  { name: 'Docker Build', status: 'done', color: '#3fb950' },
  { name: 'Docker Push', status: 'done', color: '#3fb950' },
  { name: 'Ansible Deploy', status: 'done', color: '#3fb950' },
]

export default function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">AI-Powered Self-Healing Code Quality Platform</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/review')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          Run Code Review
        </button>
      </div>

      {/* Hero banner */}
      <div className="hero-banner">
        <div className="hero-content">
          <h2>Self-Healing DevOps Pipeline</h2>
          <p>
            Submit a GitHub repository URL → The platform clones it, runs SonarQube analysis,
            feeds issues to an AI model, and generates code fixes you can approve with one click.
            Approved fixes are automatically committed and a Pull Request is opened on GitHub.
          </p>
          <button className="btn-primary hero-btn" onClick={() => navigate('/review')}>
            Start Analysis →
          </button>
        </div>
        <div className="hero-diagram">
          {['Git Push', 'Jenkins', 'SonarQube', 'AI Fix', 'PR Created'].map((step, i, arr) => (
            <div key={step} className="hero-diagram-row">
              <div className="hero-step">{step}</div>
              {i < arr.length - 1 && <div className="hero-arrow">↓</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Jenkins pipeline overview */}
      <section className="dashboard-section">
        <h2 className="section-title">
          <span className="section-title-icon" style={{ color: '#d33833' }}>⚙</span>
          Jenkins Pipeline Stages
        </h2>
        <div className="pipeline-track">
          {PIPELINE_STAGES.map((stage, i) => (
            <div key={stage.name} className="pipeline-stage-wrap">
              <div className="pipeline-stage">
                <div className="pipeline-stage-check" style={{ color: stage.color }}>✓</div>
                <span>{stage.name}</span>
              </div>
              {i < PIPELINE_STAGES.length - 1 && <div className="pipeline-connector" />}
            </div>
          ))}
        </div>
      </section>

      {/* Tech stack cards */}
      <section className="dashboard-section">
        <h2 className="section-title">
          <span className="section-title-icon">🛠</span>
          Technology Stack
        </h2>
        <div className="tech-grid">
          {TECH_CARDS.map((tech) => (
            <div key={tech.name} className="tech-card" style={{ '--card-color': tech.color, '--card-bg': tech.bg }}>
              <div className="tech-card-header">
                <span className="tech-card-icon">{tech.icon}</span>
                <div>
                  <div className="tech-card-name">{tech.name}</div>
                  <div className="tech-card-role">{tech.role}</div>
                </div>
              </div>
              <p className="tech-card-desc">{tech.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="dashboard-section">
        <h2 className="section-title">
          <span className="section-title-icon">📋</span>
          How It Works
        </h2>
        <div className="steps-list">
          {[
            { n: '1', title: 'Submit Repository', body: 'Paste any public GitHub repo URL in the Code Review page and hit Run Analysis.' },
            { n: '2', title: 'SonarQube Scans', body: 'The backend clones the repo, runs Maven + SonarQube, then fetches all reported issues.' },
            { n: '3', title: 'AI Explains Issues', body: 'Each issue is sent to CodeLlama:7b (Ollama) which explains the problem and proposes a fix.' },
            { n: '4', title: 'Review & Approve', body: 'Browse each issue card. Click "Approve Fix" to apply the patch and auto-open a GitHub PR.' },
            { n: '5', title: 'PR Merged by Team', body: 'Your team reviews the AI-generated PR. Safe, human-approved merges only.' },
          ].map((step) => (
            <div key={step.n} className="step-item">
              <div className="step-number">{step.n}</div>
              <div>
                <div className="step-title">{step.title}</div>
                <div className="step-body">{step.body}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
