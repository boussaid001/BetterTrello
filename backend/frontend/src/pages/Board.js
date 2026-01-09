import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { boards, lists, cards, labels, comments } from '../api';
import { useAuth } from '../context/AuthContext';

const LABEL_COLORS = [
  { name: 'Green', value: '#10b981' },
  { name: 'Yellow', value: '#f59e0b' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Pink', value: '#ec4899' },
];

const DEFAULT_LISTS = [
  { name: 'Backlog' },
  { name: 'To Do' },
  { name: 'In Progress' },
  { name: 'Done' }
];

export default function Board() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isPM } = useAuth();
  const [board, setBoard] = useState(null);
  const [boardLists, setBoardLists] = useState([]);
  const [boardLabels, setBoardLabels] = useState([]);
  const [cardsByList, setCardsByList] = useState({});
  const [showListModal, setShowListModal] = useState(false);
  const [showCardDetail, setShowCardDetail] = useState(null);
  const [showLabelModal, setShowLabelModal] = useState(false);
  const [cardComments, setCardComments] = useState([]);
  const [listForm, setListForm] = useState({ name: '' });
  const [labelForm, setLabelForm] = useState({ name: '', color: '#3b82f6' });
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [addingCardToList, setAddingCardToList] = useState(null);
  const [quickCardTitle, setQuickCardTitle] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const dragOperationRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [bdRes, lstRes, lblRes] = await Promise.all([
        boards.getOne(id),
        lists.getByBoard(id),
        labels.getByBoard(id),
      ]);
      setBoard(bdRes.data.data);
      const fetchedLists = lstRes.data.data || [];
      setBoardLists(fetchedLists);
      setBoardLabels(lblRes.data.data || []);
      
      const cardsData = {};
      for (const lst of fetchedLists) {
        try {
          const cRes = await cards.getByList(lst._id);
          cardsData[lst._id] = cRes.data.data.cards || cRes.data.data || [];
        } catch (e) {
          cardsData[lst._id] = [];
        }
      }
      setCardsByList(cardsData);
    } catch (err) {
      navigate('/');
    }
    setLoading(false);
  }, [id, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const loadComments = async (cardId) => {
    try {
      const res = await comments.getByCard(cardId);
      setCardComments(res.data.data || []);
    } catch (e) {
      setCardComments([]);
    }
  };

  const createDefaultLists = async () => {
    for (const item of DEFAULT_LISTS) {
      await lists.create({ name: item.name, board: id });
    }
    load();
  };

  const handleCreateList = async (e) => {
    e.preventDefault();
    if (!listForm.name.trim()) return;
    await lists.create({ ...listForm, board: id });
    setShowListModal(false);
    setListForm({ name: '' });
    load();
  };

  const handleQuickAddCard = async (listId) => {
    if (!quickCardTitle.trim()) return;
    await cards.create({ title: quickCardTitle, list: listId });
    setQuickCardTitle('');
    setAddingCardToList(null);
    load();
  };

  const handleDeleteList = async () => {
    if (confirmDelete?.type === 'list') {
      await lists.delete(confirmDelete.id);
      setConfirmDelete(null);
      load();
    }
  };

  const handleDeleteCard = async () => {
    if (confirmDelete?.type === 'card') {
      await cards.delete(confirmDelete.id);
      setConfirmDelete(null);
      setShowCardDetail(null);
      load();
    }
  };

  const handleCreateLabel = async (e) => {
    e.preventDefault();
    if (!labelForm.name.trim()) return;
    await labels.create({ ...labelForm, board: id });
    setShowLabelModal(false);
    setLabelForm({ name: '', color: '#3b82f6' });
    load();
  };

  const handleDeleteLabel = async (labelId) => {
    await labels.delete(labelId);
    load();
  };

  const handleToggleLabel = async (labelId) => {
    if (!showCardDetail) return;
    const hasLabel = showCardDetail.labels?.some((l) => l._id === labelId);
    try {
      if (hasLabel) {
        await labels.removeFromCard(showCardDetail._id, labelId);
      } else {
        await labels.applyToCard(showCardDetail._id, labelId);
      }
      const updated = await cards.getOne(showCardDetail._id);
      setShowCardDetail(updated.data.data);
      load();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await comments.create({ content: commentText, card: showCardDetail._id });
    setCommentText('');
    loadComments(showCardDetail._id);
  };

  const handleDeleteComment = async (commentId) => {
    await comments.delete(commentId);
    loadComments(showCardDetail._id);
  };

  const openCardDetail = async (card) => {
    const fullCard = await cards.getOne(card._id);
    setShowCardDetail(fullCard.data.data);
    loadComments(card._id);
  };

  const onDragEnd = async (result) => {
    const { source, destination, draggableId, type } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;
    if (dragOperationRef.current) return;
    dragOperationRef.current = true;

    try {
      if (type === 'list') {
        const newLists = Array.from(boardLists);
        const [removed] = newLists.splice(source.index, 1);
        newLists.splice(destination.index, 0, removed);
        setBoardLists(newLists);
        try {
          await lists.reorder(id, newLists.map((l) => l._id));
        } catch (e) {
          load();
        }
      } else {
        const sourceListId = source.droppableId;
        const destListId = destination.droppableId;
        const sourceCards = cardsByList[sourceListId];
        if (!sourceCards || !Array.isArray(sourceCards)) {
          load();
          return;
        }
        const movedCard = sourceCards[source.index];
        if (!movedCard) {
          load();
          return;
        }

        const newSourceCards = [...sourceCards];
        const [removedCard] = newSourceCards.splice(source.index, 1);

        if (sourceListId === destListId) {
          newSourceCards.splice(destination.index, 0, removedCard);
          setCardsByList((prev) => ({ ...prev, [sourceListId]: newSourceCards }));
          try {
            await cards.update(draggableId, { position: destination.index });
          } catch (e) {
            load();
          }
        } else {
          const destCards = cardsByList[destListId] ? [...cardsByList[destListId]] : [];
          destCards.splice(destination.index, 0, { ...removedCard, list: destListId });
          setCardsByList((prev) => ({
            ...prev,
            [sourceListId]: newSourceCards,
            [destListId]: destCards,
          }));
          try {
            await cards.update(draggableId, { list: destListId, position: destination.index });
          } catch (e) {
            load();
          }
        }
      }
    } catch (error) {
      load();
    } finally {
      dragOperationRef.current = false;
    }
  };

  if (loading) {
    return (
      <div className="app">
        <Sidebar />
        <main className="kb-main">
          <div className="kb-loading">
            <div className="kb-spinner"></div>
            <p>Loading board...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!board) {
    return (
      <div className="app">
        <Sidebar />
        <main className="kb-main">
          <div className="kb-empty">
            <h2>Board not found</h2>
            <p>The board you are looking for does not exist.</p>
            <button className="kb-btn kb-btn-primary" onClick={() => navigate('/')}>
              Go Home
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <Sidebar />
      <main className="kb-main">
        <div className="kb-toolbar">
          <div className="kb-toolbar-left">
            <button className="kb-back" onClick={() => navigate(-1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
              </svg>
            </button>
            <div className="kb-board-info">
              <h1>{board.name}</h1>
              <span>{boardLists.length} lists</span>
            </div>
          </div>
          <div className="kb-toolbar-right">
            <button className="kb-toolbar-btn" onClick={() => setShowLabelModal(true)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.63 5.84C17.27 5.33 16.67 5 16 5L5 5.01C3.9 5.01 3 5.9 3 7v10c0 1.1.9 1.99 2 1.99L16 19c.67 0 1.27-.33 1.63-.84L22 12l-4.37-6.16z" />
              </svg>
              Labels
            </button>
            {boardLists.length === 0 && isPM && (
              <button className="kb-toolbar-btn kb-toolbar-btn-accent" onClick={createDefaultLists}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                </svg>
                Quick Setup
              </button>
            )}
          </div>
        </div>

        <div className="kb-board">
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="board" type="list" direction="horizontal">
              {(provided) => (
                <div className="kb-columns" ref={provided.innerRef} {...provided.droppableProps}>
                  {boardLists.map((lst, index) => (
                    <Draggable key={lst._id} draggableId={lst._id} index={index} isDragDisabled={!isPM}>
                      {(provided, snapshot) => (
                        <div
                          className={`kb-column ${snapshot.isDragging ? 'kb-column-dragging' : ''}`}
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                        >
                          <div className="kb-column-header" {...provided.dragHandleProps}>
                            <h3>{lst.name}</h3>
                            <div className="kb-column-actions">
                              <span className="kb-column-count">{(cardsByList[lst._id] || []).length}</span>
                              {isPM && (
                                <button
                                  className="kb-column-delete"
                                  onClick={() => setConfirmDelete({ type: 'list', id: lst._id, name: lst.name })}
                                >
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                                  </svg>
                                </button>
                              )}
                            </div>
                          </div>

                          <Droppable droppableId={lst._id} type="card">
                            {(provided, snapshot) => (
                              <div
                                className={`kb-column-body ${snapshot.isDraggingOver ? 'kb-column-body-over' : ''}`}
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                              >
                                {(cardsByList[lst._id] || []).map((card, idx) => (
                                  <Draggable key={card._id} draggableId={card._id} index={idx}>
                                    {(provided, snapshot) => (
                                      <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                        className={`kb-card ${snapshot.isDragging ? 'kb-card-dragging' : ''}`}
                                        onClick={() => !snapshot.isDragging && openCardDetail(card)}
                                      >
                                        {card.labels?.length > 0 && (
                                          <div className="kb-card-labels">
                                            {card.labels.map((lbl) => (
                                              <span key={lbl._id} style={{ backgroundColor: lbl.color }}></span>
                                            ))}
                                          </div>
                                        )}
                                        <p className="kb-card-title">{card.title}</p>
                                        {(card.description || card.assignees?.length > 0) && (
                                          <div className="kb-card-meta">
                                            {card.description && (
                                              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                                <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
                                              </svg>
                                            )}
                                            {card.assignees?.length > 0 && (
                                              <div className="kb-card-avatars">
                                                {card.assignees.slice(0, 2).map((a) => (
                                                  <img key={a._id} src={a.avatar || '/default-avatar.png'} alt="" />
                                                ))}
                                                {card.assignees.length > 2 && <span>+{card.assignees.length - 2}</span>}
                                              </div>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </Draggable>
                                ))}
                                {provided.placeholder}
                              </div>
                            )}
                          </Droppable>

                          <div className="kb-column-footer">
                            {addingCardToList === lst._id ? (
                              <div className="kb-add-card-form">
                                <textarea
                                  placeholder="Enter card title..."
                                  value={quickCardTitle}
                                  onChange={(e) => setQuickCardTitle(e.target.value)}
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                      e.preventDefault();
                                      handleQuickAddCard(lst._id);
                                    }
                                    if (e.key === 'Escape') {
                                      setAddingCardToList(null);
                                      setQuickCardTitle('');
                                    }
                                  }}
                                />
                                <div className="kb-add-card-actions">
                                  <button className="kb-btn kb-btn-primary kb-btn-sm" onClick={() => handleQuickAddCard(lst._id)}>
                                    Add
                                  </button>
                                  <button
                                    className="kb-btn kb-btn-ghost kb-btn-sm"
                                    onClick={() => {
                                      setAddingCardToList(null);
                                      setQuickCardTitle('');
                                    }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button className="kb-add-card" onClick={() => setAddingCardToList(lst._id)}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                                </svg>
                                Add card
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                  {isPM && (
                    <button className="kb-add-column" onClick={() => setShowListModal(true)}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                      </svg>
                      Add List
                    </button>
                  )}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>
      </main>

      {showListModal && (
        <Modal
          title="Create List"
          onClose={() => setShowListModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowListModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreateList}>Create</button>
            </>
          }
        >
          <form onSubmit={handleCreateList}>
            <div className="form-group">
              <label>List Name</label>
              <input
                value={listForm.name}
                onChange={(e) => setListForm({ name: e.target.value })}
                placeholder="e.g., To Do"
                required
                autoFocus
              />
            </div>
          </form>
        </Modal>
      )}

      {showLabelModal && (
        <Modal title="Labels" onClose={() => setShowLabelModal(false)}>
          <div className="kb-labels-modal">
            {boardLabels.length > 0 && (
              <div className="kb-labels-list">
                {boardLabels.map((lbl) => (
                  <div key={lbl._id} className="kb-label-row">
                    <div className="kb-label-preview" style={{ backgroundColor: lbl.color }}>{lbl.name}</div>
                    <button className="kb-label-delete" onClick={() => handleDeleteLabel(lbl._id)}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="kb-label-form">
              <h4>Create Label</h4>
              <form onSubmit={handleCreateLabel}>
                <input
                  value={labelForm.name}
                  onChange={(e) => setLabelForm({ ...labelForm, name: e.target.value })}
                  placeholder="Label name"
                  required
                />
                <div className="kb-color-grid">
                  {LABEL_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      className={`kb-color-btn ${labelForm.color === c.value ? 'active' : ''}`}
                      style={{ backgroundColor: c.value }}
                      onClick={() => setLabelForm({ ...labelForm, color: c.value })}
                    />
                  ))}
                </div>
                <button type="submit" className="kb-btn kb-btn-primary">Create Label</button>
              </form>
            </div>
          </div>
        </Modal>
      )}

      {showCardDetail && (
        <div className="kb-modal-overlay" onClick={() => setShowCardDetail(null)}>
          <div className="kb-card-modal" onClick={(e) => e.stopPropagation()}>
            <div className="kb-card-modal-header">
              <h2>{showCardDetail.title}</h2>
              <button className="kb-modal-close" onClick={() => setShowCardDetail(null)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                </svg>
              </button>
            </div>
            <div className="kb-card-modal-content">
              <div className="kb-card-section">
                <h4>Labels</h4>
                <div className="kb-card-labels-picker">
                  {boardLabels.map((lbl) => {
                    const isActive = showCardDetail.labels?.some((l) => l._id === lbl._id);
                    return (
                      <button
                        key={lbl._id}
                        className={`kb-label-chip ${isActive ? 'active' : ''}`}
                        onClick={() => handleToggleLabel(lbl._id)}
                        style={{ '--color': lbl.color }}
                      >
                        <span className="kb-label-dot" style={{ backgroundColor: lbl.color }}></span>
                        {lbl.name}
                        {isActive && (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                  {boardLabels.length === 0 && <p className="kb-muted">No labels yet</p>}
                </div>
              </div>

              <div className="kb-card-section">
                <h4>Description</h4>
                <div className="kb-card-desc">
                  {showCardDetail.description || <span className="kb-muted">No description</span>}
                </div>
              </div>

              {showCardDetail.assignees?.length > 0 && (
                <div className="kb-card-section">
                  <h4>Assignees</h4>
                  <div className="kb-card-assignees">
                    {showCardDetail.assignees.map((a) => (
                      <div key={a._id} className="kb-assignee">
                        <img src={a.avatar || '/default-avatar.png'} alt="" />
                        <span>{a.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="kb-card-section">
                <h4>Comments ({cardComments.length})</h4>
                <div className="kb-comments">
                  {cardComments.map((c) => (
                    <div key={c._id} className="kb-comment">
                      <img src={c.author?.avatar || '/default-avatar.png'} alt="" />
                      <div className="kb-comment-body">
                        <div className="kb-comment-meta">
                          <strong>{c.author?.name}</strong>
                          <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                          {c.author?._id === user?._id && (
                            <button onClick={() => handleDeleteComment(c._id)}>Delete</button>
                          )}
                        </div>
                        <p>{c.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleAddComment} className="kb-comment-form">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                  />
                  <button type="submit" className="kb-btn kb-btn-primary kb-btn-sm">Send</button>
                </form>
              </div>
            </div>
            <div className="kb-card-modal-footer">
              <button
                className="kb-btn kb-btn-danger"
                onClick={() => setConfirmDelete({ type: 'card', id: showCardDetail._id, name: showCardDetail.title })}
              >
                Delete Card
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <ConfirmDialog
          title={confirmDelete.type === 'list' ? 'Delete List' : 'Delete Card'}
          message={`Delete "${confirmDelete.name}"? This cannot be undone.`}
          onConfirm={confirmDelete.type === 'list' ? handleDeleteList : handleDeleteCard}
          onCancel={() => setConfirmDelete(null)}
          type="danger"
        />
      )}
    </div>
  );
}
