import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { auth } from '../api';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const t = searchParams.get('token');
    if (!t) {
      setError('Invalid or missing reset token');
    } else {
      setToken(t);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await auth.resetPassword(token, password);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to reset password');
    }
    setLoading(false);
  };

  return (
    <div className="jira-auth-page">
      <div className="jira-auth-left">
        <div className="jira-hero">
          <h1>Create new<br /><span>password</span></h1>
          <p>Choose a strong password to protect your account</p>
          <div className="jira-features">
            <div className="jira-feature">
              <div className="jira-feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>
              </div>
              <div><h4>Strong Password</h4><p>At least 8 characters</p></div>
            </div>
            <div className="jira-feature">
              <div className="jira-feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>
              </div>
              <div><h4>Secure Account</h4><p>Keep your data safe</p></div>
            </div>
            <div className="jira-feature">
              <div className="jira-feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
              </div>
              <div><h4>All Set</h4><p>Sign in with new password</p></div>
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
              <h2>Password reset successful</h2>
              <p>Your password has been changed. Redirecting to login...</p>
              <Link to="/login" className="jira-btn-primary">Sign in now</Link>
            </div>
          ) : (
            <>
              <h2>Set new password</h2>
              <p className="jira-subtitle">Your new password must be different from previous passwords</p>
              <form onSubmit={handleSubmit}>
                <div className="jira-form-group">
                  <label>New password</label>
                  <input 
                    type="password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    placeholder="At least 8 characters" 
                    required 
                    minLength={8}
                  />
                  <small>Must be at least 8 characters</small>
                </div>
                <div className="jira-form-group">
                  <label>Confirm password</label>
                  <input 
                    type="password" 
                    value={confirmPassword} 
                    onChange={(e) => setConfirmPassword(e.target.value)} 
                    placeholder="Confirm your password" 
                    required 
                  />
                </div>
                {error && <div className="jira-error">{error}</div>}
                <button type="submit" className="jira-btn-primary" disabled={loading || !token}>
                  {loading ? <><span className="jira-spinner"></span> Resetting...</> : 'Reset password'}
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
