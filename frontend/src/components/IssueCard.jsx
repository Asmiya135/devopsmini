import { useState } from 'react'
import { approveFix } from '../api/reviewApi'
import './IssueCard.css'

export default function IssueCard({ index, issue, repoUrl, isResolved, onResolved }) {
  const [approveStatus, setApproveStatus] = useState('idle') // idle | loading | done | error
  const [prUrl, setPrUrl] = useState(null)
  const [approveError, setApproveError] = useState('')
  const [showFix, setShowFix] = useState(false)

  async function handleApprove() {
    if (!window.confirm(`Apply the AI fix for this issue and open a GitHub PR?\n\nFile: ${issue.file}\nLine: ${issue.line}`)) return
    setApproveStatus('loading')
    setApproveError('')
    try {
      const result = await approveFix({
        repoUrl,
        filePath: issue.file,
        suggestedFix: issue.suggestedFix,
        line: issue.line,
        issueMessage: issue.problem,
      })
      setPrUrl(result.pullRequestUrl)
      setApproveStatus('done')
      onResolved()
    } catch (err) {
      setApproveError(err.message)
      setApproveStatus('error')
    }
  }

  return (
    <div className={`issue-card ${isResolved ? 'issue-card--resolved' : ''}`}>
      {/* Header */}
      <div className="issue-card-header">
        <div className="issue-meta">
          <span className="issue-index">#{index + 1}</span>
          <div className="issue-location">
            <svg className="issue-icon-file" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            <code className="issue-file">{issue.file}</code>
            {issue.line && (
              <span className="issue-line-badge">Line {issue.line}</span>
            )}
          </div>
        </div>
        {isResolved ? (
          <span className="issue-badge issue-badge--fixed">✓ PR Created</span>
        ) : (
          <span className="issue-badge issue-badge--open">Open</span>
        )}
      </div>

      {/* Problem */}
      <div className="issue-section">
        <p className="issue-section-label">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          Problem
        </p>
        <p className="issue-problem">{issue.problem}</p>
      </div>

      {/* AI Explanation */}
      {issue.explanation && (
        <div className="issue-section">
          <p className="issue-section-label">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            AI Explanation
          </p>
          <p className="issue-explanation">{issue.explanation}</p>
        </div>
      )}

      {/* Suggested Fix toggle */}
      {issue.suggestedFix && (
        <div className="issue-section">
          <button
            className="issue-fix-toggle"
            onClick={() => setShowFix((v) => !v)}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points={showFix ? '18 15 12 9 6 15' : '6 9 12 15 18 9'}/>
            </svg>
            {showFix ? 'Hide' : 'Show'} Suggested Fix
          </button>
          {showFix && (
            <div className="issue-code-block">
              <div className="issue-code-header">
                <span>Suggested Fix</span>
                <button
                  className="issue-copy-btn"
                  onClick={() => navigator.clipboard?.writeText(issue.suggestedFix)}
                >
                  Copy
                </button>
              </div>
              <pre className="issue-code"><code>{issue.suggestedFix}</code></pre>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="issue-actions">
        {approveStatus === 'done' && prUrl ? (
          <a
            href={prUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="issue-pr-link"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>
              <line x1="6" y1="9" x2="6" y2="15"/><path d="M18 9V7a2 2 0 0 0-2-2H8"/>
            </svg>
            View Pull Request →
          </a>
        ) : (
          !isResolved && (
            <button
              className="btn-approve"
              onClick={handleApprove}
              disabled={approveStatus === 'loading' || !issue.suggestedFix}
              title={!issue.suggestedFix ? 'No fix available for this issue' : undefined}
            >
              {approveStatus === 'loading' ? (
                <>
                  <span className="spinner-sm" />
                  Creating PR…
                </>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  Approve Fix & Create PR
                </>
              )}
            </button>
          )
        )}

        {approveStatus === 'error' && (
          <div className="issue-approve-error">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
            </svg>
            {approveError}
          </div>
        )}
      </div>
    </div>
  )
}
