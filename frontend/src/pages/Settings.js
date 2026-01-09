import { useState, useRef, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { users, getAvatarUrl } from '../api';
import { useAuth } from '../context/AuthContext';

const TabIcon = ({ name }) => {
  const icons = {
    profile: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>,
    extended: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>,
    security: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>,
  };
  return icons[name] || null;
};

export default function Settings() {
  const { user, login } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [extendedProfile, setExtendedProfile] = useState({ bio: '', phone: '', location: '', company: '', website: '' });
  const [password, setPassword] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [msg, setMsg] = useState({ profile: '', password: '', avatar: '', extended: '' });
  const [msgType, setMsgType] = useState({ profile: '', password: '', avatar: '', extended: '' });
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState({ profile: false, extended: false, password: false });
  const fileInputRef = useRef(null);

  useEffect(() => { loadProfile(); }, []);

  const loadProfile = async () => {
    try {
      const { data } = await users.getProfile();
      if (data.data.profile) {
        setExtendedProfile({
          bio: data.data.profile.bio || '',
          phone: data.data.profile.phone || '',
          location: data.data.profile.location || '',
          company: data.data.profile.company || '',
          website: data.data.profile.website || '',
        });
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    }
  };

  const showMessage = (field, message, type = 'success') => {
    setMsg(prev => ({ ...prev, [field]: message }));
    setMsgType(prev => ({ ...prev, [field]: type }));
    setTimeout(() => setMsg(prev => ({ ...prev, [field]: '' })), 4000);
  };

  const handleProfile = async (e) => {
    e.preventDefault();
    setSaving(prev => ({ ...prev, profile: true }));
    try {
      const { data } = await users.updateProfile(profile);
      login({ ...user, ...data.data }, localStorage.getItem('token'));
      showMessage('profile', 'Profile updated successfully!', 'success');
    } catch (err) {
      showMessage('profile', err.response?.data?.error?.message || 'Error updating profile', 'error');
    }
    setSaving(prev => ({ ...prev, profile: false }));
  };

  const handleExtendedProfile = async (e) => {
    e.preventDefault();
    setSaving(prev => ({ ...prev, extended: true }));
    try {
      await users.updateExtendedProfile(extendedProfile);
      showMessage('extended', 'Extended profile updated!', 'success');
    } catch (err) {
      showMessage('extended', err.response?.data?.error?.message || 'Error updating profile', 'error');
    }
    setSaving(prev => ({ ...prev, extended: false }));
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (password.newPassword !== password.confirmPassword) {
      showMessage('password', 'Passwords do not match', 'error');
      return;
    }
    if (password.newPassword.length < 8) {
      showMessage('password', 'Password must be at least 8 characters', 'error');
      return;
    }
    setSaving(prev => ({ ...prev, password: true }));
    try {
      await users.changePassword({ oldPassword: password.oldPassword, newPassword: password.newPassword });
      setPassword({ oldPassword: '', newPassword: '', confirmPassword: '' });
      showMessage('password', 'Password changed successfully!', 'success');
    } catch (err) {
      showMessage('password', err.response?.data?.error?.message || 'Error changing password', 'error');
    }
    setSaving(prev => ({ ...prev, password: false }));
  };

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { showMessage('avatar', 'Please select an image file', 'error'); return; }
    if (file.size > 5 * 1024 * 1024) { showMessage('avatar', 'Image must be less than 5MB', 'error'); return; }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const { data } = await users.uploadAvatar(formData);
      login({ ...user, avatar: data.data.avatar }, localStorage.getItem('token'));
      showMessage('avatar', 'Avatar updated successfully!', 'success');
    } catch (err) {
      showMessage('avatar', err.response?.data?.error?.message || 'Error uploading avatar', 'error');
    }
    setUploading(false);
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: 'profile' },
    { id: 'extended', label: 'Extended Info', icon: 'extended' },
    { id: 'security', label: 'Security', icon: 'security' },
  ];

  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <Header title="Settings" />
        <div className="content">
          <div className="settings-page">
            <div className="settings-sidebar">
              <div className="settings-sidebar-header">
                <div className="settings-user-preview">
                  <img src={getAvatarUrl(user?.avatar)} alt="Avatar" />
                  <div className="settings-user-info">
                    <span className="settings-user-name">{user?.name}</span>
                    <span className="settings-user-email">{user?.email}</span>
                  </div>
                </div>
              </div>
              <nav className="settings-nav">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    className={`settings-nav-item ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <TabIcon name={tab.icon} />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>

            <div className="settings-content">
              {activeTab === 'profile' && (
                <div className="settings-section">
                  <div className="settings-section-header">
                    <h2>Profile Settings</h2>
                    <p>Manage your personal information and profile picture</p>
                  </div>

                  <div className="settings-card">
                    <div className="settings-card-header">
                      <h3>Profile Picture</h3>
                    </div>
                    <div className="settings-card-body">
                      <div className="avatar-upload-modern">
                        <div className="avatar-preview-modern" onClick={handleAvatarClick}>
                          <img src={getAvatarUrl(user?.avatar)} alt="Avatar" />
                          <div className="avatar-overlay-modern">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                              <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                            </svg>
                            <span>Change</span>
                          </div>
                          {uploading && <div className="avatar-loading"><div className="avatar-spinner" /></div>}
                        </div>
                        <input type="file" ref={fileInputRef} onChange={handleAvatarChange} accept="image/*" style={{ display: 'none' }} />
                        <div className="avatar-info-modern">
                          <h4>Upload a new photo</h4>
                          <p>JPG, PNG or GIF. Max size 5MB.</p>
                          <button className="btn-upload" onClick={handleAvatarClick}>Choose File</button>
                        </div>
                      </div>
                      {msg.avatar && <div className={`settings-message ${msgType.avatar}`}>{msg.avatar}</div>}
                    </div>
                  </div>

                  <div className="settings-card">
                    <div className="settings-card-header">
                      <h3>Basic Information</h3>
                    </div>
                    <div className="settings-card-body">
                      <form onSubmit={handleProfile}>
                        <div className="form-grid">
                          <div className="form-group-modern">
                            <label>Full Name</label>
                            <input 
                              value={profile.name} 
                              onChange={(e) => setProfile({ ...profile, name: e.target.value })} 
                              placeholder="Enter your name"
                            />
                          </div>
                          <div className="form-group-modern">
                            <label>Email Address</label>
                            <input 
                              type="email" 
                              value={profile.email} 
                              onChange={(e) => setProfile({ ...profile, email: e.target.value })} 
                              placeholder="Enter your email"
                            />
                          </div>
                        </div>
                        {msg.profile && <div className={`settings-message ${msgType.profile}`}>{msg.profile}</div>}
                        <div className="settings-card-actions">
                          <button type="submit" className="btn-save" disabled={saving.profile}>
                            {saving.profile ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'extended' && (
                <div className="settings-section">
                  <div className="settings-section-header">
                    <h2>Extended Profile</h2>
                    <p>Add more details about yourself</p>
                  </div>

                  <div className="settings-card">
                    <div className="settings-card-header">
                      <h3>About You</h3>
                    </div>
                    <div className="settings-card-body">
                      <form onSubmit={handleExtendedProfile}>
                        <div className="form-group-modern full-width">
                          <label>Bio</label>
                          <textarea 
                            value={extendedProfile.bio} 
                            onChange={(e) => setExtendedProfile({ ...extendedProfile, bio: e.target.value })} 
                            placeholder="Tell us about yourself..."
                            maxLength={500}
                            rows={4}
                          />
                          <span className="char-count">{extendedProfile.bio.length}/500</span>
                        </div>

                        <div className="form-grid">
                          <div className="form-group-modern">
                            <label>Phone Number</label>
                            <input 
                              value={extendedProfile.phone} 
                              onChange={(e) => setExtendedProfile({ ...extendedProfile, phone: e.target.value })} 
                              placeholder="+1 234 567 8900"
                            />
                          </div>
                          <div className="form-group-modern">
                            <label>Location</label>
                            <input 
                              value={extendedProfile.location} 
                              onChange={(e) => setExtendedProfile({ ...extendedProfile, location: e.target.value })} 
                              placeholder="City, Country"
                            />
                          </div>
                        </div>

                        <div className="form-grid">
                          <div className="form-group-modern">
                            <label>Company</label>
                            <input 
                              value={extendedProfile.company} 
                              onChange={(e) => setExtendedProfile({ ...extendedProfile, company: e.target.value })} 
                              placeholder="Your company"
                            />
                          </div>
                          <div className="form-group-modern">
                            <label>Website</label>
                            <input 
                              value={extendedProfile.website} 
                              onChange={(e) => setExtendedProfile({ ...extendedProfile, website: e.target.value })} 
                              placeholder="https://yourwebsite.com"
                            />
                          </div>
                        </div>

                        {msg.extended && <div className={`settings-message ${msgType.extended}`}>{msg.extended}</div>}
                        <div className="settings-card-actions">
                          <button type="submit" className="btn-save" disabled={saving.extended}>
                            {saving.extended ? 'Saving...' : 'Save Extended Profile'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="settings-section">
                  <div className="settings-section-header">
                    <h2>Security Settings</h2>
                    <p>Manage your password and account security</p>
                  </div>

                  <div className="settings-card">
                    <div className="settings-card-header">
                      <h3>Change Password</h3>
                    </div>
                    <div className="settings-card-body">
                      <form onSubmit={handlePassword}>
                        <div className="form-group-modern full-width">
                          <label>Current Password</label>
                          <input 
                            type="password" 
                            value={password.oldPassword} 
                            onChange={(e) => setPassword({ ...password, oldPassword: e.target.value })}
                            placeholder="Enter current password"
                          />
                        </div>
                        <div className="form-grid">
                          <div className="form-group-modern">
                            <label>New Password</label>
                            <input 
                              type="password" 
                              value={password.newPassword} 
                              onChange={(e) => setPassword({ ...password, newPassword: e.target.value })}
                              placeholder="Enter new password"
                              minLength={8}
                            />
                          </div>
                          <div className="form-group-modern">
                            <label>Confirm New Password</label>
                            <input 
                              type="password" 
                              value={password.confirmPassword} 
                              onChange={(e) => setPassword({ ...password, confirmPassword: e.target.value })}
                              placeholder="Confirm new password"
                              minLength={8}
                            />
                          </div>
                        </div>
                        <p className="form-hint">Password must be at least 8 characters long</p>
                        {msg.password && <div className={`settings-message ${msgType.password}`}>{msg.password}</div>}
                        <div className="settings-card-actions">
                          <button type="submit" className="btn-save" disabled={saving.password}>
                            {saving.password ? 'Changing...' : 'Change Password'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>

                  <div className="settings-card settings-card-danger">
                    <div className="settings-card-header">
                      <h3>Danger Zone</h3>
                    </div>
                    <div className="settings-card-body">
                      <div className="danger-item">
                        <div className="danger-info">
                          <h4>Delete Account</h4>
                          <p>Once you delete your account, there is no going back. Please be certain.</p>
                        </div>
                        <button className="btn-danger-outline">Delete Account</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
