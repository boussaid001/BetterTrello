import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import { workspaces, boards } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [data, setData] = useState({ workspaces: [], boards: [] });
  const [page, setPage] = useState({ ws: 1, bd: 1 });
  const [pages, setPages] = useState({ ws: 1, bd: 1 });
  const [totals, setTotals] = useState({ ws: 0, bd: 0 });
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user, isPM } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const [wsRes, bdRes] = await Promise.all([workspaces.getAll(page.ws), boards.getAll(page.bd)]);
      setData({ 
        workspaces: wsRes.data.data.workspaces || wsRes.data.data || [], 
        boards: bdRes.data.data.boards || bdRes.data.data || [] 
      });
      setPages({ 
        ws: wsRes.data.data.pages || 1, 
        bd: bdRes.data.data.pages || 1 
      });
      setTotals({
        ws: wsRes.data.data.total || (wsRes.data.data.workspaces || wsRes.data.data || []).length,
        bd: bdRes.data.data.total || (bdRes.data.data.boards || bdRes.data.data || []).length
      });
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, [page.ws, page.bd]);

  const handleCreate = async (e) => {
    e.preventDefault();
    await workspaces.create(form);
    setShowModal(false);
    setForm({ name: '', description: '' });
    load();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <Header title="Dashboard" />
        <div className="content">
          {/* Welcome Section */}
          <div className="welcome-section">
            <div className="welcome-content">
              <h1 className="welcome-title">
                <span className="welcome-greeting">{getGreeting()},</span>
                <span className="welcome-name">{user?.name?.split(' ')[0] || 'there'}!</span>
              </h1>
              <p className="welcome-subtitle">Here's what's happening with your projects today.</p>
            </div>
            <div className="welcome-illustration">
              <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
                <circle cx="60" cy="60" r="50" fill="url(#grad1)" opacity="0.2"/>
                <circle cx="60" cy="60" r="35" fill="url(#grad1)" opacity="0.3"/>
                <path d="M45 55L55 65L75 45" stroke="url(#grad1)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                <defs>
                  <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1"/>
                    <stop offset="100%" stopColor="#8b5cf6"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card"><h4>Workspaces</h4><div className="value">{totals.ws}</div></div>
            <div className="stat-card"><h4>Boards</h4><div className="value">{totals.bd}</div></div>
            <div className="stat-card"><h4>Active Projects</h4><div className="value">{totals.bd}</div></div>
            <div className="stat-card"><h4>Team Members</h4><div className="value">-</div></div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2>Workspaces</h2>
            {isPM && <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Workspace</button>}
          </div>
          
          {loading ? (
            <div className="empty-state"><p>Loading...</p></div>
          ) : data.workspaces.length === 0 ? (
            <div className="empty-state">
              <p>No workspaces yet. Create one to get started!</p>
            </div>
          ) : (
            <div className="grid">
              {data.workspaces.map((ws) => (
                <div key={ws._id} className="project-card" onClick={() => navigate(`/workspace/${ws._id}`)}>
                  <h3>{ws.name}</h3>
                  <p>{ws.description || 'No description'}</p>
                  <p style={{ marginTop: 8, fontSize: 12, color: '#6b778c' }}>{ws.members?.length || 0} members</p>
                </div>
              ))}
            </div>
          )}
          <Pagination page={page.ws} pages={pages.ws} onPageChange={(p) => setPage({ ...page, ws: p })} />

          <h2 style={{ marginTop: 32, marginBottom: 16 }}>Recent Boards</h2>
          {data.boards.length === 0 ? (
            <div className="empty-state">
              <p>No boards yet. Create a workspace first!</p>
            </div>
          ) : (
            <div className="grid">
              {data.boards.map((bd) => (
                <div key={bd._id} className="project-card" style={{ borderLeftColor: bd.backgroundColor || '#0079bf' }} onClick={() => navigate(`/board/${bd._id}`)}>
                  <h3>{bd.name}</h3>
                  <p>{bd.workspace?.name || 'Workspace'}</p>
                </div>
              ))}
            </div>
          )}
          <Pagination page={page.bd} pages={pages.bd} onPageChange={(p) => setPage({ ...page, bd: p })} />
        </div>
      </main>

      {showModal && (
        <Modal title="Create Workspace" onClose={() => setShowModal(false)} footer={
          <><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleCreate}>Create</button></>
        }>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label>Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required autoFocus />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
