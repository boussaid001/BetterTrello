import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../api';
import { useAuth } from '../context/AuthContext';

export default function VerifyEmail() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  useEffect(() => {
    if (user?.emailVerified) navigate('/');
  }, [user, navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (index, value) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData('text').slice(0, 6);
    if (/^\d+$/.test(paste)) {
      const newOtp = paste.split('').concat(Array(6 - paste.length).fill(''));
      setOtp(newOtp);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setError('Please enter the complete 6-digit code');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await auth.verifyEmail(otpCode);
      setSuccess('Email verified successfully!');
      updateUser({ ...user, emailVerified: true });
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Verification failed');
    }
    setLoading(false);
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    try {
      await auth.resendOTP();
      setSuccess('New verification code sent to your email');
      setCountdown(60);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to resend code');
    }
    setResending(false);
  };

  return (
    <div className="jira-auth-page">
      <div className="jira-auth-left">
        <div className="jira-hero">
          <h1>Verify your<br /><span>email address</span></h1>
          <p>We need to confirm your email to keep your account secure</p>
          <div className="jira-features">
            <div className="jira-feature">
              <div className="jira-feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
              </div>
              <div><h4>Check Your Inbox</h4><p>We sent a 6-digit code</p></div>
            </div>
            <div className="jira-feature">
              <div className="jira-feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>
              </div>
              <div><h4>Secure Account</h4><p>Protect your data</p></div>
            </div>
            <div className="jira-feature">
              <div className="jira-feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
              </div>
              <div><h4>Almost Done</h4><p>One step to go</p></div>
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
          <h2>Enter verification code</h2>
          <p className="jira-subtitle">We sent a code to <strong>{user?.email}</strong></p>
          <form onSubmit={handleSubmit}>
            <div className="otp-container" onPaste={handlePaste}>
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value.replace(/\D/g, ''))}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="otp-input"
                  autoFocus={index === 0}
                />
              ))}
            </div>
            {error && <div className="jira-error">{error}</div>}
            {success && <div className="jira-success">{success}</div>}
            <button type="submit" className="jira-btn-primary" disabled={loading}>
              {loading ? <><span className="jira-spinner"></span> Verifying...</> : 'Verify Email'}
            </button>
          </form>
          <div className="jira-resend">
            <p>Didn't receive the code?</p>
            <button 
              type="button" 
              onClick={handleResend} 
              disabled={resending || countdown > 0}
              className="jira-btn-link"
            >
              {resending ? 'Sending...' : countdown > 0 ? `Resend in ${countdown}s` : 'Resend code'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
