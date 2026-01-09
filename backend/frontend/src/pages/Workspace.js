import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { workspaces, boards, users } from '../api';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#0079bf', '#d29034', '#519839', '#b04632', '#89609e', '#cd5a91', '#4bbf6b', '#00aecc'];

export default function Workspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isPM } = useAuth();
  const [workspace, setWorkspace] = useState(null);
  const [wsBoards, setWsBoards] = useState([]);
  const [showBoardModal, setShowBoardModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [boardForm, setBoardForm] = useState({ name: '', description: '', backgroundColor: '#0079bf' });
  const [memberEmail, setMemberEmail] = useState('');
  const [memberError, setMemberError] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const wsRes = await workspaces.getOne(id);
      setWorkspace(wsRes.data.data);
      const bdRes = await boards.getAll();
      const allBoards = bdRes.data.data.boards || bdRes.data.data || [];
      setWsBoards(allBoards.filter((b) => (b.workspace?._id || b.workspace) === id));
    } catch (err) { navigate('/'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]);

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    await boards.create({ ...boardForm, workspace: id });
    setShowBoardModal(false);
    setBoardForm({ name: '', description: '', backgroundColor: '#0079bf' });
    load();
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setMemberError('');
    try {
      const searchRes = await users.searchByEmail(memberEmail);
      const foundUser = searchRes.data.data;
      await workspaces.addMember(id, foundUser._id);
      setShowMemberModal(false);
      setMemberEmail('');
      load();
    } catch (err) {
      setMemberError(err.response?.data?.error?.message || 'User not found with this email');
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      await workspaces.removeMember(id, memberId);
      setConfirmDelete(null);
      load();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to remove member');
    }
  };

  const handleDelete = async () => {
    await workspaces.delete(id);
    navigate('/');
  };

  const isOwner = workspace?.owner?._id === user?._id || workspace?.owner === user?._id;

  if (loading || !workspace) {
    return (
      <div className="app"><Sidebar /><main className="main"><Header title="Loading..." />
        <div className="content"><div className="workspace-loading"><div className="workspace-loading-spinner" /><p>Loading workspace...</p></div></div>
      </main></div>
    );
  }

  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <Header title={workspace.name} />
        <div className="content">
          <div className="workspace-page">
            {/* Workspace Hero */}
            <div className="workspace-hero">
              <div className="workspace-hero-bg" />
              <div className="workspace-hero-content">
                <div className="workspace-hero-icon">
                  {workspace.name.charAt(0).toUpperCase()}
                </div>
                <div className="workspace-hero-info">
                  <h1>{workspace.name}</h1>
                  <p>{workspace.description || 'No description provided'}</p>
                </div>
                <div className="workspace-hero-actions">
                  {isPM && (
                    <button className="workspace-btn workspace-btn-primary" onClick={() => setShowBoardModal(true)}>
                      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
                      New Board
                    </button>
                  )}
                  {isOwner && (
                    <button className="workspace-btn workspace-btn-secondary" onClick={() => setShowMemberModal(true)}>
                      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                      Add Member
                    </button>
                  )}
                  {isOwner && (
                    <button className="workspace-btn workspace-btn-danger" onClick={() => setConfirmDelete({ type: 'workspace' })}>
                      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Team Section */}
            <div className="workspace-section">
              <div className="workspace-section-header">
                <h2>
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
                  Team Members
                </h2>
                <span className="workspace-section-count">{(workspace.members?.length || 0) + 1} members</span>
              </div>
              <div className="workspace-team-grid">
                <div className="workspace-team-card owner">
                  <div className="workspace-team-avatar">
                    <img src={workspace.owner?.avatar || '/default-avatar.png'} alt={workspace.owner?.name} />
                    <span className="workspace-team-badge">Owner</span>
                  </div>
                  <div className="workspace-team-info">
                    <span className="workspace-team-name">{workspace.owner?.name || 'Owner'}</span>
                    <span className="workspace-team-email">{workspace.owner?.email}</span>
                  </div>
                </div>
                {workspace.members?.map((m) => (
                  <div key={m._id} className="workspace-team-card">
                    <div className="workspace-team-avatar">
                      <img src={m.avatar || '/default-avatar.png'} alt={m.name} />
                    </div>
                    <div className="workspace-team-info">
                      <span className="workspace-team-name">{m.name}</span>
                      <span className="workspace-team-email">{m.email}</span>
                    </div>
                    {isOwner && (
                      <button className="workspace-team-remove" onClick={() => setConfirmDelete({ type: 'member', id: m._id, name: m.name })}>
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Boards Section */}
            <div className="workspace-section">
              <div className="workspace-section-header">
                <h2>
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
                  Boards
                </h2>
                <span className="workspace-section-count">{wsBoards.length} boards</span>
              </div>
              {wsBoards.length === 0 ? (
                <div className="workspace-empty">
                  <div className="workspace-empty-icon">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
                  </div>
                  <h3>No boards yet</h3>
                  <p>Create your first board to start organizing your work</p>
                  {isPM && (
                    <button className="workspace-btn workspace-btn-primary" onClick={() => setShowBoardModal(true)}>
                      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
                      Create Board
                    </button>
                  )}
                </div>
              ) : (
                <div className="workspace-boards-grid">
                  {wsBoards.map((bd) => (
                    <div 
                      key={bd._id} 
                      className="workspace-board-card" 
                      onClick={() => navigate(`/board/${bd._id}`)}
                      style={{ '--board-color': bd.backgroundColor || '#0079bf' }}
                    >
                      <div className="workspace-board-header">
                        <div className="workspace-board-color" />
                      </div>
                      <div className="workspace-board-body">
                        <h3>{bd.name}</h3>
                        <p>{bd.description || 'No description'}</p>
                      </div>
                      <div className="workspace-board-footer">
                        <span className="workspace-board-meta">
                          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
                          Board
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {showBoardModal && (
        <Modal title="Create Board" onClose={() => setShowBoardModal(false)} footer={
          <><button className="btn btn-secondary" onClick={() => setShowBoardModal(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleCreateBoard}>Create</button></>
        }>
          <form onSubmit={handleCreateBoard}>
            <div className="form-group"><label>Name</label><input value={boardForm.name} onChange={(e) => setBoardForm({ ...boardForm, name: e.target.value })} required autoFocus /></div>
            <div className="form-group"><label>Description</label><textarea value={boardForm.description} onChange={(e) => setBoardForm({ ...boardForm, description: e.target.value })} /></div>
            <div className="form-group"><label>Color</label>
              <div className="color-picker">
                {COLORS.map((c) => (
                  <div key={c} onClick={() => setBoardForm({ ...boardForm, backgroundColor: c })} className={`color-option ${boardForm.backgroundColor === c ? 'selected' : ''}`} style={{ background: c }} />
                ))}
              </div>
            </div>
          </form>
        </Modal>
      )}

      {showMemberModal && (
        <Modal title="Add Member" onClose={() => { setShowMemberModal(false); setMemberError(''); setMemberEmail(''); }} footer={
          <><button className="btn btn-secondary" onClick={() => { setShowMemberModal(false); setMemberError(''); }}>Cancel</button>
          <button className="btn btn-primary" onClick={handleAddMember}>Add Member</button></>
        }>
          <form onSubmit={handleAddMember}>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} placeholder="Enter user's email address" required autoFocus />
              <small>Enter the email of the user you want to add to this workspace</small>
            </div>
            {memberError && <p className="error">{memberError}</p>}
          </form>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          title={confirmDelete.type === 'workspace' ? 'Delete Workspace' : 'Remove Member'}
          message={confirmDelete.type === 'workspace' 
            ? 'Are you sure you want to delete this workspace? All boards and cards will be permanently deleted.'
            : `Are you sure you want to remove "${confirmDelete.name}" from this workspace?`}
          onConfirm={confirmDelete.type === 'workspace' ? handleDelete : () => handleRemoveMember(confirmDelete.id)}
          onCancel={() => setConfirmDelete(null)}
          type="danger"
        />
      )}
    </div>
  );
}
