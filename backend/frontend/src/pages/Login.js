import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { auth } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await auth.login(form);
      login(data.data.user, data.data.token);
      if (!data.data.user.emailVerified) {
        navigate('/verify-email');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Login failed');
    }
    setLoading(false);
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    setLoading(true);
    try {
      const { data } = await auth.googleAuth(credentialResponse.credential);
      if (data.success && data.data.user && data.data.token) {
        login(data.data.user, data.data.token);
        navigate('/', { replace: true });
      } else {
        setError('Invalid response from server');
      }
    } catch (err) {
      console.error('Google auth error:', err);
      setError(err.response?.data?.error?.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = (error) => {
    console.error('Google sign-in error:', error);
    setError('Google sign-in was cancelled or failed');
  };

  return (
    <div className="jira-auth-page">
      <div className="jira-auth-left">
        <div className="jira-auth-media">
          <img src="https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800&q=80" alt="Project Management" className="jira-auth-image" />
        </div>
        <div className="jira-hero">
          <h1>Focus on results,<br /><span>not administration</span></h1>
          <p>AI-optimized project management that eliminates tedious tasks</p>
          <div className="jira-features">
            <div className="jira-feature">
              <div className="jira-feature-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg></div>
              <div><h4>Kanban Boards</h4><p>Visualize your workflow</p></div>
            </div>
            <div className="jira-feature">
              <div className="jira-feature-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg></div>
              <div><h4>Team Collaboration</h4><p>Work together seamlessly</p></div>
            </div>
            <div className="jira-feature">
              <div className="jira-feature-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2.05v2.02c3.95.49 7 3.85 7 7.93 0 3.21-1.92 6-4.72 7.28L13 17v5h5l-1.22-1.22C19.91 19.07 22 15.76 22 12c0-5.18-3.95-9.45-9-9.95zM11 2.05C5.94 2.55 2 6.81 2 12c0 3.76 2.09 7.07 5.22 8.78L6 22h5v-5l-2.28 2.28C6.92 18 5 15.21 5 12c0-4.08 3.05-7.44 7-7.93V2.05z"/></svg></div>
              <div><h4>Fast & Intuitive</h4><p>Get things done quickly</p></div>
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
          <h2>Sign in to your account</h2>
          <form onSubmit={handleSubmit}>
            <div className="jira-form-group">
              <label>Email address</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" required />
            </div>
            <div className="jira-form-group">
              <label>Password</label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Enter your password" required />
              <Link to="/forgot-password" className="jira-forgot-link">Forgot password?</Link>
            </div>
            {error && <div className="jira-error">{error}</div>}
            <button type="submit" className="jira-btn-primary" disabled={loading}>
              {loading ? <><span className="jira-spinner"></span> Signing in...</> : 'Sign in'}
            </button>
          </form>
          <div className="jira-divider"><span>or continue with</span></div>
          <div className="google-btn-wrapper">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              theme="outline"
              size="large"
              width="100%"
              text="signin_with"
            />
          </div>
          <p className="jira-auth-link">Don't have an account? <Link to="/register">Sign up for free</Link></p>
        </div>
      </div>
    </div>
  );
}
