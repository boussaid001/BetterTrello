import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAvatarUrl } from '../api';
import AiChatPopup from './AiChatPopup';

export default function Header({ title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [showAiChat, setShowAiChat] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleBadge = {
    admin: 'badge-admin',
    projectmanager: 'badge-pm',
    user: 'badge-user',
  };

  return (
    <header className="header">
      <div className="header-left">
        <h1>{title}</h1>
      </div>
      <div className="header-right">
        <span className={`badge ${roleBadge[user?.role]}`}>{user?.role}</span>
        <button className="btn-ask-ai" onClick={() => setShowAiChat(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"/>
            <circle cx="7.5" cy="14.5" r="1.5"/>
            <circle cx="16.5" cy="14.5" r="1.5"/>
          </svg>
          Ask AI
        </button>
        <AiChatPopup isOpen={showAiChat} onClose={() => setShowAiChat(false)} />
        <div className="dropdown">
          <img src={getAvatarUrl(user?.avatar)} alt="Avatar" className="avatar" onClick={() => setShowMenu(!showMenu)} />
          {showMenu && (
            <div className="dropdown-menu">
              <div className="dropdown-item user-info">
                <strong>{user?.name}</strong>
              </div>
              <div className="dropdown-item" onClick={() => { navigate('/settings'); setShowMenu(false); }}>Settings</div>
              <div className="dropdown-item" onClick={handleLogout}>Logout</div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
