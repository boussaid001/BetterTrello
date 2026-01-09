import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import { admin } from '../api';
import { useAuth } from '../context/AuthContext';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [page, setPage] = useState(1);
  const [wsPage, setWsPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [wsPages, setWsPages] = useState(1);
  const [stats, setStats] = useState({ users: 0, workspaces: 0, boards: 0, cards: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const { user: currentUser } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const [usersRes, statsRes, wsRes] = await Promise.all([
        admin.getUsers(page),
        admin.getStats(),
        admin.getWorkspaces(wsPage)
      ]);
      setUsers(usersRes.data.data.users || []);
      setPages(usersRes.data.data.pages || 1);
      setStats(statsRes.data.data);
      setWorkspaces(wsRes.data.data?.workspaces || []);
      setWsPages(wsRes.data.data?.pages || 1);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [page, wsPage]);

  const handleRoleChange = async (userId, role) => {
    try { await admin.updateRole(userId, role); load(); }
    catch (err) { alert(err.response?.data?.error?.message || 'Error updating role'); }
  };

  const handleDeleteUser = async () => {
    if (confirmDelete?.type === 'user') {
      try { await admin.deleteUser(confirmDelete.id); setConfirmDelete(null); load(); }
      catch (err) { alert(err.response?.data?.error?.message || 'Error deleting user'); }
    }
  };

  const handleDeleteWorkspace = async () => {
    if (confirmDelete?.type === 'workspace') {
      try { await admin.deleteWorkspace(confirmDelete.id); setConfirmDelete(null); load(); }
      catch (err) { alert(err.response?.data?.error?.message || 'Error deleting workspace'); }
    }
  };

  const roleBadge = { admin: 'badge-admin', projectmanager: 'badge-pm', user: 'badge-user' };
  const roleDistribution = users.reduce((acc, u) => { acc[u.role] = (acc[u.role] || 0) + 1; return acc; }, {});
  const maxStat = Math.max(stats.users, stats.workspaces, stats.boards, stats.cards) || 1;

  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <Header title="Admin Dashboard" />
        <div className="content">
          <div className="admin-tabs">
            <button className={`admin-tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
            <button className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>Users</button>
            <button className={`admin-tab ${activeTab === 'workspaces' ? 'active' : ''}`} onClick={() => setActiveTab('workspaces')}>Workspaces</button>
          </div>

          {activeTab === 'overview' && (
            <>
              <div className="stats-grid">
                <div className="stat-card"><h4>Total Users</h4><div className="value">{stats.users}</div></div>
                <div className="stat-card"><h4>Workspaces</h4><div className="value">{stats.workspaces}</div></div>
                <div className="stat-card"><h4>Boards</h4><div className="value">{stats.boards}</div></div>
                <div className="stat-card"><h4>Cards</h4><div className="value">{stats.cards}</div></div>
              </div>

              <div className="charts-grid">
                <div className="chart-card">
                  <h3>Statistics Overview</h3>
                  <div className="bar-chart">
                    <div className="bar-item">
                      <span className="bar-label">Users</span>
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${(stats.users / maxStat) * 100}%`, background: '#0052cc' }}></div></div>
                      <span className="bar-value">{stats.users}</span>
                    </div>
                    <div className="bar-item">
                      <span className="bar-label">Workspaces</span>
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${(stats.workspaces / maxStat) * 100}%`, background: '#00875a' }}></div></div>
                      <span className="bar-value">{stats.workspaces}</span>
                    </div>
                    <div className="bar-item">
                      <span className="bar-label">Boards</span>
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${(stats.boards / maxStat) * 100}%`, background: '#ff991f' }}></div></div>
                      <span className="bar-value">{stats.boards}</span>
                    </div>
                    <div className="bar-item">
                      <span className="bar-label">Cards</span>
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${(stats.cards / maxStat) * 100}%`, background: '#de350b' }}></div></div>
                      <span className="bar-value">{stats.cards}</span>
                    </div>
                  </div>
                </div>

                <div className="chart-card">
                  <h3>User Roles Distribution</h3>
                  <div className="donut-chart">
                    <div className="donut-legend">
                      <div className="legend-item"><span className="legend-color" style={{ background: '#de350b' }}></span>Admin: {roleDistribution.admin || 0}</div>
                      <div className="legend-item"><span className="legend-color" style={{ background: '#00875a' }}></span>PM: {roleDistribution.projectmanager || 0}</div>
                      <div className="legend-item"><span className="legend-color" style={{ background: '#0052cc' }}></span>User: {roleDistribution.user || 0}</div>
                    </div>
                    <div className="donut-visual">
                      <svg viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#dfe1e6" strokeWidth="3"></circle>
                        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#de350b" strokeWidth="3" strokeDasharray={`${((roleDistribution.admin || 0) / (stats.users || 1)) * 100} 100`} strokeDashoffset="25"></circle>
                        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#00875a" strokeWidth="3" strokeDasharray={`${((roleDistribution.projectmanager || 0) / (stats.users || 1)) * 100} 100`} strokeDashoffset={`${25 - ((roleDistribution.admin || 0) / (stats.users || 1)) * 100}`}></circle>
                        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#0052cc" strokeWidth="3" strokeDasharray={`${((roleDistribution.user || 0) / (stats.users || 1)) * 100} 100`} strokeDashoffset={`${25 - ((roleDistribution.admin || 0) + (roleDistribution.projectmanager || 0)) / (stats.users || 1) * 100}`}></circle>
                      </svg>
                      <div className="donut-center">{stats.users}<small>users</small></div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'users' && (
            <>
              <h2 style={{ marginBottom: 16 }}>User Management</h2>
              {loading ? <div className="empty-state"><p>Loading...</p></div> : (
                <table className="table">
                  <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Joined</th><th>Actions</th></tr></thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <img src={u.avatar || '/default-avatar.png'} alt="" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} />
                            {u.name}
                          </div>
                        </td>
                        <td>{u.email}</td>
                        <td><span className={`badge ${roleBadge[u.role] || 'badge-user'}`}>{u.role}</span></td>
                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div className="table-actions">
                            <select className="action-select" value={u.role} onChange={(e) => handleRoleChange(u._id, e.target.value)} disabled={u._id === currentUser?._id}>
                              <option value="user">User</option>
                              <option value="projectmanager">Project Manager</option>
                              <option value="admin">Admin</option>
                            </select>
                            <button className="btn btn-sm btn-danger" onClick={() => setConfirmDelete({ type: 'user', id: u._id, name: u.name })} disabled={u._id === currentUser?._id}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <Pagination page={page} pages={pages} onPageChange={setPage} />
            </>
          )}

          {activeTab === 'workspaces' && (
            <>
              <h2 style={{ marginBottom: 16 }}>Workspace Management</h2>
              {loading ? <div className="empty-state"><p>Loading...</p></div> : (
                <table className="table">
                  <thead><tr><th>Workspace</th><th>Owner</th><th>Members</th><th>Created</th><th>Actions</th></tr></thead>
                  <tbody>
                    {workspaces.map((ws) => (
                      <tr key={ws._id}>
                        <td><strong>{ws.name}</strong><br /><small style={{ color: '#6b778c' }}>{ws.description || 'No description'}</small></td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <img src={ws.owner?.avatar || '/default-avatar.png'} alt="" style={{ width: 24, height: 24, borderRadius: '50%' }} />
                            {ws.owner?.name || 'Unknown'}
                          </div>
                        </td>
                        <td>
                          <div className="member-avatars">
                            {ws.members?.slice(0, 5).map((m) => <img key={m._id} src={m.avatar || '/default-avatar.png'} alt={m.name} title={m.name} />)}
                            {ws.members?.length > 5 && <span className="member-more">+{ws.members.length - 5}</span>}
                            {(!ws.members || ws.members.length === 0) && <span style={{ color: '#6b778c', fontSize: 12 }}>No members</span>}
                          </div>
                        </td>
                        <td>{new Date(ws.createdAt).toLocaleDateString()}</td>
                        <td><button className="btn btn-sm btn-danger" onClick={() => setConfirmDelete({ type: 'workspace', id: ws._id, name: ws.name })}>Delete</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <Pagination page={wsPage} pages={wsPages} onPageChange={setWsPage} />
            </>
          )}
        </div>
      </main>

      {confirmDelete && (
        <ConfirmDialog
          title={confirmDelete.type === 'user' ? 'Delete User' : 'Delete Workspace'}
          message={`Are you sure you want to delete "${confirmDelete.name}"? ${confirmDelete.type === 'user' ? 'All their data will be removed.' : 'All boards and cards will be deleted.'} This action cannot be undone.`}
          onConfirm={confirmDelete.type === 'user' ? handleDeleteUser : handleDeleteWorkspace}
          onCancel={() => setConfirmDelete(null)}
          type="danger"
        />
      )}
    </div>
  );
}
