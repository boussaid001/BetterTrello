import { useState } from 'react';
import { Link } from 'react-router-dom';
import { auth } from '../api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await auth.forgotPassword(email);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to send reset email');
    }
    setLoading(false);
  };

  return (
    <div className="jira-auth-page">
      <div className="jira-auth-left">
        <div className="jira-hero">
          <h1>Reset your<br /><span>password</span></h1>
          <p>No worries, we'll send you reset instructions</p>
          <div className="jira-features">
            <div className="jira-feature">
              <div className="jira-feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
              </div>
              <div><h4>Check Your Email</h4><p>We'll send a reset link</p></div>
            </div>
            <div className="jira-feature">
              <div className="jira-feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>
              </div>
              <div><h4>Create New Password</h4><p>Choose a strong one</p></div>
            </div>
            <div className="jira-feature">
              <div className="jira-feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
              </div>
              <div><h4>Back to Work</h4><p>Sign in and continue</p></div>
            </div>
          </div>
        </div>
      </div>
      <div className="jira-auth-right">
        <div className="jira-auth-box">
          <div className="jira-logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="#0052cc"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
            <span className="jira-logo-text">BetterTrello</span>
          </div>
          {success ? (
            <div className="jira-success-box">
              <div className="jira-success-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="#22c55e"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
              </div>
              <h2>Check your email</h2>
              <p>We sent a password reset link to <strong>{email}</strong></p>
              <p className="jira-hint">Didn't receive the email? Check your spam folder or try again.</p>
              <button onClick={() => setSuccess(false)} className="jira-btn-secondary">Try another email</button>
              <Link to="/login" className="jira-btn-link">Back to sign in</Link>
            </div>
          ) : (
            <>
              <h2>Forgot password?</h2>
              <p className="jira-subtitle">Enter your email and we'll send you a reset link</p>
              <form onSubmit={handleSubmit}>
                <div className="jira-form-group">
                  <label>Email address</label>
                  <input 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    placeholder="you@company.com" 
                    required 
                  />
                </div>
                {error && <div className="jira-error">{error}</div>}
                <button type="submit" className="jira-btn-primary" disabled={loading}>
                  {loading ? <><span className="jira-spinner"></span> Sending...</> : 'Send reset link'}
                </button>
              </form>
              <Link to="/login" className="jira-btn-link jira-back-link">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
                Back to sign in
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
