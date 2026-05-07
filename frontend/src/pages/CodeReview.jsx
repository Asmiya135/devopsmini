import { useState } from 'react'
import IssueCard from '../components/IssueCard'
import { runCodeReview } from '../api/reviewApi'
import './CodeReview.css'

const EXAMPLE_REPOS = [
  'https://github.com/spring-projects/spring-petclinic',
  'https://github.com/eugenp/tutorials',
]

export default function CodeReview() {
  const [repoUrl, setRepoUrl] = useState('')
  const [status, setStatus] = useState('idle') // idle | scanning | done | error
  const [issues, setIssues] = useState([])
  const [errorMsg, setErrorMsg] = useState('')
  const [resolvedIds, setResolvedIds] = useState(new Set())

  async function handleSubmit(e) {
    e.preventDefault()
    if (!repoUrl.trim()) return
    setStatus('scanning')
    setIssues([])
    setErrorMsg('')
    setResolvedIds(new Set())
    try {
      const data = await runCodeReview(repoUrl.trim())
      setIssues(data.issues || [])
      setStatus('done')
    } catch (err) {
      setErrorMsg(err.message)
      setStatus('error')
    }
  }

  function handleResolved(idx) {
    setResolvedIds((prev) => new Set([...prev, idx]))
  }

  const openCount = issues.filter((_, i) => !resolvedIds.has(i)).length
  const fixedCount = resolvedIds.size

  return (
    <div className="code-review">
      <div className="page-header">
        <div>
          <h1 className="page-title">Code Review</h1>
          <p className="page-subtitle">AI-powered analysis with one-click auto-fix PRs</p>
        </div>
      </div>

      {/* Form */}
      <div className="review-form-card">
        <form onSubmit={handleSubmit} className="review-form">
          <label className="review-form-label">GitHub Repository URL</label>
          <div className="review-form-row">
            <input
              className="review-form-input"
              type="url"
              placeholder="https://github.com/owner/repo"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              disabled={status === 'scanning'}
            />
            <button
              className="btn-primary review-form-btn"
              type="submit"
              disabled={status === 'scanning' || !repoUrl.trim()}
            >
              {status === 'scanning' ? (
                <>
                  <span className="spinner-sm" />
                  Scanning…
                </>
              ) : (
                <>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                  Run Analysis
                </>
              )}
            </button>
          </div>
          <div className="review-form-examples">
            <span className="review-form-example-label">Try:</span>
            {EXAMPLE_REPOS.map((url) => (
              <button
                key={url}
                type="button"
                className="review-form-example"
                onClick={() => setRepoUrl(url)}
                disabled={status === 'scanning'}
              >
                {url.replace('https://github.com/', '')}
              </button>
            ))}
          </div>
        </form>
      </div>

      {/* Scanning state */}
      {status === 'scanning' && (
        <div className="review-scanning">
          <div className="scanning-anim">
            <div className="scanning-ring" />
            <div className="scanning-ring scanning-ring-2" />
            <div className="scanning-ring scanning-ring-3" />
          </div>
          <div className="scanning-text">
            <p className="scanning-title">Analysing Repository…</p>
            <p className="scanning-sub">
              Cloning repo → Running SonarQube → AI explaining issues
            </p>
            <p className="scanning-note">This may take 1–3 minutes for the first scan.</p>
          </div>
          <div className="scanning-steps">
            {[
              'Cloning repository',
              'Running Maven SonarQube analysis',
              'Fetching issues from SonarQube API',
              'Generating AI explanations & fixes',
            ].map((step) => (
              <div key={step} className="scanning-step">
                <span className="scanning-step-dot" />
                {step}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {status === 'error' && (
        <div className="review-error">
          <div className="review-error-icon">✕</div>
          <div>
            <p className="review-error-title">Analysis Failed</p>
            <p className="review-error-body">{errorMsg}</p>
            <p className="review-error-hint">
              Make sure the repo is public, SonarQube is running at localhost:9000, and Ollama is running at localhost:11434.
            </p>
          </div>
        </div>
      )}

      {/* Results */}
      {status === 'done' && (
        <>
          <div className="review-results-header">
            <div className="review-results-stats">
              <div className="stat-badge">
                <span className="stat-badge-count">{issues.length}</span>
                <span className="stat-badge-label">Issues Found</span>
              </div>
              <div className="stat-badge stat-badge-open">
                <span className="stat-badge-count">{openCount}</span>
                <span className="stat-badge-label">Open</span>
              </div>
              <div className="stat-badge stat-badge-fixed">
                <span className="stat-badge-count">{fixedCount}</span>
                <span className="stat-badge-label">Fixed via PR</span>
              </div>
            </div>
          </div>

          {issues.length === 0 ? (
            <div className="review-empty">
              <div className="review-empty-icon">✓</div>
              <p className="review-empty-title">No Issues Found</p>
              <p className="review-empty-sub">
                SonarQube returned no issues for this repository. Great quality!
              </p>
            </div>
          ) : (
            <div className="issues-list">
              {issues.map((issue, i) => (
                <IssueCard
                  key={i}
                  index={i}
                  issue={issue}
                  repoUrl={repoUrl}
                  isResolved={resolvedIds.has(i)}
                  onResolved={() => handleResolved(i)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
