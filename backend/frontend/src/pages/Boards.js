import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { boards } from '../api';

const COLORS = ['#0079bf', '#d29034', '#519839', '#b04632', '#89609e', '#cd5a91', '#4bbf6b', '#00aecc'];

export default function Boards() {
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [editModal, setEditModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', description: '', backgroundColor: '#0079bf' });
  const navigate = useNavigate();

  const load = async () => {
    const { data: res } = await boards.getAll(page);
    setData(res.data.boards || []);
    setPages(res.data.pages || 1);
  };

  useEffect(() => { load(); }, [page]);

  const openEditModal = (bd, e) => {
    e.stopPropagation();
    setEditForm({ name: bd.name, description: bd.description || '', backgroundColor: bd.backgroundColor || '#0079bf' });
    setEditModal(bd);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await boards.update(editModal._id, editForm);
      setEditModal(null);
      load();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to update board');
    }
  };

  const handleDelete = async () => {
    try {
      await boards.delete(confirmDelete._id);
      setConfirmDelete(null);
      load();
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to delete board');
    }
  };

  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <Header title="All Boards" />
        <div className="content">
          {data.length === 0 ? (
            <div className="empty-state">
              <img src="https://cdn-icons-png.flaticon.com/512/4076/4076549.png" alt="Empty" />
              <p>No boards yet. Create a workspace first!</p>
            </div>
          ) : (
            <div className="grid">
              {data.map((bd) => (
                <div key={bd._id} className="project-card" style={{ borderLeftColor: bd.backgroundColor }} onClick={() => navigate(`/board/${bd._id}`)}>
                  <div className="project-card-header">
                    <h3>{bd.name}</h3>
                    <div className="action-dropdown" onClick={(e) => e.stopPropagation()}>
                      <button className="action-dropdown-trigger">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                          <circle cx="12" cy="5" r="2"/>
                          <circle cx="12" cy="12" r="2"/>
                          <circle cx="12" cy="19" r="2"/>
                        </svg>
                      </button>
                      <div className="action-dropdown-menu">
                        <button className="action-dropdown-item" onClick={(e) => openEditModal(bd, e)}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                          </svg>
                          Edit
                        </button>
                        <button className="action-dropdown-item danger" onClick={(e) => { e.stopPropagation(); setConfirmDelete(bd); }}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                          </svg>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                  <p>{bd.workspace?.name}</p>
                  <p style={{ fontSize: 12, color: '#6b778c', marginTop: 8 }}>{bd.description || 'No description'}</p>
                </div>
              ))}
            </div>
          )}
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </div>
      </main>

      {editModal && (
        <Modal title="Edit Board" onClose={() => setEditModal(null)} footer={
          <><button className="btn btn-secondary" onClick={() => setEditModal(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleUpdate}>Save Changes</button></>
        }>
          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label>Name</label>
              <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required autoFocus />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Color</label>
              <div className="color-picker">
                {COLORS.map((c) => (
                  <div key={c} onClick={() => setEditForm({ ...editForm, backgroundColor: c })} className={`color-option ${editForm.backgroundColor === c ? 'selected' : ''}`} style={{ background: c }} />
                ))}
              </div>
            </div>
          </form>
        </Modal>
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Delete Board"
          message={`Are you sure you want to delete "${confirmDelete.name}"? All lists and cards will be permanently deleted.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
          type="danger"
        />
      )}
    </div>
  );
}
