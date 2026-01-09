import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { auth } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await auth.register(form);
      login(data.data.user, data.data.token);
      navigate('/verify-email');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Registration failed');
    }
    setLoading(false);
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');
    try {
      const { data } = await auth.googleAuth(credentialResponse.credential);
      login(data.data.user, data.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Google sign-up failed');
    }
  };

  const handleGoogleError = () => {
    setError('Google sign-up was cancelled or failed');
  };

  return (
    <div className="jira-auth-page">
      <div className="jira-auth-left">
        <div className="jira-auth-media">
          <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80" alt="Team Collaboration" className="jira-auth-image" />
        </div>
        <div className="jira-hero">
          <h1>Start managing<br /><span>projects today</span></h1>
          <p>Join thousands of teams using BetterTrello to ship faster</p>
          <div className="jira-features">
            <div className="jira-feature">
              <div className="jira-feature-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg></div>
              <div><h4>Free to Start</h4><p>No credit card required</p></div>
            </div>
            <div className="jira-feature">
              <div className="jira-feature-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg></div>
              <div><h4>Secure & Private</h4><p>Your data is protected</p></div>
            </div>
            <div className="jira-feature">
              <div className="jira-feature-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21z"/></svg></div>
              <div><h4>Setup in Minutes</h4><p>Get started instantly</p></div>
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
          <h2>Create your account</h2>
          <form onSubmit={handleSubmit}>
            <div className="jira-form-group">
              <label>Full name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="John Doe" required />
            </div>
            <div className="jira-form-group">
              <label>Work email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" required />
            </div>
            <div className="jira-form-group">
              <label>Password</label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" required minLength={8} />
              <small>Must be at least 8 characters</small>
            </div>
            {error && <div className="jira-error">{error}</div>}
            <button type="submit" className="jira-btn-primary" disabled={loading}>
              {loading ? <><span className="jira-spinner"></span> Creating account...</> : 'Create account'}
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
              text="signup_with"
            />
          </div>
          <p className="jira-auth-link">Already have an account? <Link to="/login">Sign in</Link></p>
          <p className="jira-terms">By signing up, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a></p>
        </div>
      </div>
    </div>
  );
}
